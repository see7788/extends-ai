(() => {
    const extensionId = 'hehggadaopoacecdllhhajmbjkdcmajg';
    const source = `webchat-codex-runtime:${extensionId}`;
    const page = window;
    const runtime = page.runtime ?? {};
    const post = message => page.postMessage({ source, ...message }, page.location.origin);
    const matches = (event, type) => event.source === page && event.origin === page.location.origin && event.data?.source === source && event.data?.type === type;

    const request = (path, init = {}) => new Promise((resolve, reject) => {
        const requestId = crypto.randomUUID();
        const receive = event => {
            if (!matches(event, 'request-result') || event.data.requestId !== requestId) return;
            page.removeEventListener('message', receive);
            if (event.data.ok) resolve(event.data.response);
            else reject(new Error(event.data.message));
        };
        page.addEventListener('message', receive);
        post({ type: 'request', requestId, path, init });
    });

    const sdkRequest = (method, args = []) => new Promise((resolve, reject) => {
        const requestId = crypto.randomUUID();
        const receive = event => {
            if (!matches(event, 'sdk-result') || event.data.requestId !== requestId) return;
            page.removeEventListener('message', receive);
            if (event.data.ok) resolve(JSON.parse(event.data.response.body));
            else reject(new Error(event.data.message));
        };
        page.addEventListener('message', receive);
        post({ type: 'sdk-request', requestId, method, args });
    });

    const createStream = (type, metaType, chunkType, endType, errorType, payload) => {
        const requestId = crypto.randomUUID();
        let receive;
        let controller;
        let settled = false;
        let body;
        const metadata = new Promise((resolve, reject) => {
            body = new ReadableStream({
                start(nextController) {
                    controller = nextController;
                    receive = event => {
                        if (event.source !== page || event.origin !== page.location.origin || event.data?.source !== source || event.data.requestId !== requestId) return;
                        if (event.data.type === metaType) {
                            resolve({ status: event.data.status, headers: event.data.headers, body });
                            return;
                        }
                        if (event.data.type === chunkType) {
                            controller.enqueue(event.data.chunk);
                            return;
                        }
                        if (event.data.type === endType) {
                            settled = true;
                            page.removeEventListener('message', receive);
                            controller.close();
                            return;
                        }
                        if (event.data.type === errorType) {
                            settled = true;
                            page.removeEventListener('message', receive);
                            const error = new Error(event.data.message);
                            reject(error);
                            controller.error(error);
                        }
                    };
                    page.addEventListener('message', receive);
                    post({ type, requestId, ...payload });
                },
                cancel() {
                    if (!settled) post({ type: type === 'sdk-stream-start' ? 'sdk-stream-cancel' : 'stream-cancel', requestId });
                    if (receive) page.removeEventListener('message', receive);
                },
            });
        });
        return metadata;
    };

    const stream = (path, init = {}) => createStream('stream-start', 'stream-meta', 'stream-chunk', 'stream-end', 'stream-error', { path, init });
    const sdkStream = (method, args) => createStream('sdk-stream-start', 'sdk-stream-meta', 'sdk-stream-chunk', 'sdk-stream-end', 'sdk-stream-error', { method, args });

    runtime[extensionId] = factory => factory({
        request,
        stream,
        getConversations: query => sdkRequest('getConversations', [query]),
        getChatRequirements: () => sdkRequest('getChatRequirements'),
        sendConversation: (payload, sentinelToken) => sdkStream('sendConversation', { payload, sentinelToken }),
    });
    page.runtime = runtime;
    console.log(`[chatgpt-extension] runtime bridge ready: ${extensionId}`);
})();
