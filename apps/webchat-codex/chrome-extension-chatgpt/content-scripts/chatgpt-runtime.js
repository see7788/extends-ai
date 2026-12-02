(() => {
    const source = 'webchat-codex-runtime:hehggadaopoacecdllhhajmbjkdcmajg';

    const createRequest = (path, init = {}, signal) => {
        const url = new URL(path, location.origin);
        if (url.origin !== location.origin || (!url.pathname.startsWith('/backend-api/') && !url.pathname.startsWith('/api/'))) throw new Error('ChatGPT runtime path is not allowed');
        return fetch(url, {
            method: init.method ?? 'GET',
            headers: init.headers ?? {},
            body: init.body,
            credentials: 'include',
            signal,
        });
    };

    const responseBody = async response => ({
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
    });

    const sdkRequest = async (method, args = []) => {
        if (method === 'getConversations') {
            const query = args[0] ?? {};
            const response = await createRequest('/backend-api/conversations?' + new URLSearchParams({
                offset: String(query.offset ?? 0),
                limit: String(query.limit ?? 28),
                order: query.order ?? 'updated',
            }));
            return responseBody(response);
        }
        if (method === 'getChatRequirements') {
            const response = await createRequest('/backend-api/sentinel/chat-requirements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: '{}',
            });
            return responseBody(response);
        }
        throw new Error(`Unsupported ChatGPT SDK method: ${method}`);
    };

    const streamConversation = async (port, args, signal) => {
        const payload = args?.payload;
        const sentinelToken = args?.sentinelToken;
        const response = await createRequest('/backend-api/f/conversation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(sentinelToken ? { 'Openai-Sentinel-Chat-Requirements-Token': sentinelToken } : {}),
            },
            body: JSON.stringify(payload),
        }, signal);
        port.postMessage({ type: 'sdk-stream-meta', status: response.status, headers: Object.fromEntries(response.headers) });
        if (response.body) {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            for (;;) {
                const chunk = await reader.read();
                if (chunk.value) port.postMessage({ type: 'sdk-stream-chunk', chunk: decoder.decode(chunk.value, { stream: !chunk.done }) });
                if (chunk.done) break;
            }
        }
        port.postMessage({ type: 'sdk-stream-end' });
    };

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message?.source !== source) return false;
        if (message.type === 'request') {
            createRequest(message.path, message.init).then(response => responseBody(response)).then(response => {
                sendResponse({ ok: true, response });
            }).catch(error => sendResponse({ ok: false, message: error instanceof Error ? error.message : String(error) }));
            return true;
        }
        if (message.type === 'sdk-request') {
            sdkRequest(message.method, message.args).then(response => {
                sendResponse({ ok: true, response });
            }).catch(error => sendResponse({ ok: false, message: error instanceof Error ? error.message : String(error) }));
            return true;
        }
        return false;
    });

    chrome.runtime.onConnect.addListener(port => {
        if (!['webchat-codex-runtime-stream', 'webchat-codex-runtime-sdk-stream'].includes(port.name)) return;
        let controller;
        let started = false;
        port.onDisconnect.addListener(() => controller?.abort());
        port.onMessage.addListener(async message => {
            if (started) return;
            if (port.name === 'webchat-codex-runtime-sdk-stream' && message?.type === 'sdk-stream-start' && message.method === 'sendConversation') {
                started = true;
                controller = new AbortController();
                try {
                    await streamConversation(port, message.args, controller.signal);
                } catch (error) {
                    if (error instanceof DOMException && error.name === 'AbortError') return;
                    port.postMessage({ type: 'sdk-stream-error', message: error instanceof Error ? error.message : String(error) });
                }
                return;
            }
            if (port.name !== 'webchat-codex-runtime-stream' || message?.type !== 'stream-start') return;
            started = true;
            controller = new AbortController();
            try {
                const response = await createRequest(message.path, message.init, controller.signal);
                port.postMessage({ type: 'stream-meta', status: response.status, headers: Object.fromEntries(response.headers) });
                if (response.body) {
                    const reader = response.body.getReader();
                    const decoder = new TextDecoder();
                    for (;;) {
                        const chunk = await reader.read();
                        if (chunk.value) port.postMessage({ type: 'stream-chunk', chunk: decoder.decode(chunk.value, { stream: !chunk.done }) });
                        if (chunk.done) break;
                    }
                }
                port.postMessage({ type: 'stream-end' });
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') return;
                port.postMessage({ type: 'stream-error', message: error instanceof Error ? error.message : String(error) });
            }
        });
    });
})();
