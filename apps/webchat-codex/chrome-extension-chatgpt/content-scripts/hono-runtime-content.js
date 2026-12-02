(() => {
    const extensionId = 'hehggadaopoacecdllhhajmbjkdcmajg';
    const source = `webchat-codex-runtime:${extensionId}`;
    const streams = new Map();
    const page = window;
    const post = message => page.postMessage({ source, ...message }, page.location.origin);
    const matches = (event, type) => event.source === page && event.origin === page.location.origin && event.data?.source === source && event.data?.type === type;

    page.addEventListener('message', event => {
        if (matches(event, 'request')) {
            chrome.runtime.sendMessage({ source, type: 'request', requestId: event.data.requestId, path: event.data.path, init: event.data.init }).then(response => {
                post({ type: 'request-result', requestId: event.data.requestId, ok: response?.ok === true, response: response?.response, message: response?.message ?? 'ChatGPT request failed' });
            }).catch(error => post({ type: 'request-result', requestId: event.data.requestId, ok: false, message: error instanceof Error ? error.message : String(error) }));
            return;
        }
        if (matches(event, 'sdk-request')) {
            chrome.runtime.sendMessage({ source, type: 'sdk-request', method: event.data.method, args: event.data.args }).then(response => {
                post({ type: 'sdk-result', requestId: event.data.requestId, ok: response?.ok === true, response: response?.response, message: response?.message ?? 'ChatGPT SDK request failed' });
            }).catch(error => post({ type: 'sdk-result', requestId: event.data.requestId, ok: false, message: error instanceof Error ? error.message : String(error) }));
            return;
        }
        if (matches(event, 'stream-start')) {
            const port = chrome.runtime.connect({ name: 'webchat-codex-runtime-stream' });
            streams.set(event.data.requestId, port);
            port.onMessage.addListener(message => post({ ...message, requestId: event.data.requestId }));
            port.onDisconnect.addListener(() => {
                streams.delete(event.data.requestId);
                if (chrome.runtime.lastError) post({ type: 'stream-error', requestId: event.data.requestId, message: chrome.runtime.lastError.message });
            });
            port.postMessage({ type: 'stream-start', requestId: event.data.requestId, path: event.data.path, init: event.data.init });
            return;
        }
        if (matches(event, 'sdk-stream-start')) {
            const port = chrome.runtime.connect({ name: 'webchat-codex-runtime-sdk-stream' });
            streams.set(event.data.requestId, port);
            port.onMessage.addListener(message => post({ ...message, requestId: event.data.requestId }));
            port.onDisconnect.addListener(() => {
                streams.delete(event.data.requestId);
                if (chrome.runtime.lastError) post({ type: 'sdk-stream-error', requestId: event.data.requestId, message: chrome.runtime.lastError.message });
            });
            port.postMessage({ type: 'sdk-stream-start', requestId: event.data.requestId, method: event.data.method, args: event.data.args });
            return;
        }
        if (matches(event, 'stream-cancel') || matches(event, 'sdk-stream-cancel')) {
            const port = streams.get(event.data.requestId);
            streams.delete(event.data.requestId);
            port?.disconnect();
        }
    });
})();
