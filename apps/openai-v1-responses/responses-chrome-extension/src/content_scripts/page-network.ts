const source = 'responses-chrome-page-network'
const pageFetch = window.fetch.bind(window)
const pageRequests = new Map<string, AbortController>()

window.fetch = (input, init) => {
    const request = new Request(input, init)
    if (request.url.includes('/backend-api/f/conversation/prepare')) {
        void request.clone().text().then(body => window.postMessage({ source, type: 'conversation.prepare.request', url: request.url, method: request.method, headers: Object.fromEntries(request.headers.entries()), body }, '*'))
        const response = pageFetch(request)
        void response.then(async value => window.postMessage({ source, type: 'conversation.prepare.response', url: value.url, status: value.status, body: await value.clone().text() }, '*'))
        return response
    }
    if (request.url.includes('/backend-api/f/conversation') && !request.url.includes('/backend-api/f/conversation/prepare')) {
        void request.clone().text().then(body => {
            const headers = Object.fromEntries(request.headers.entries())
            try {
                const parsed = JSON.parse(body) as Record<string, unknown>
                console.info('responses conversation template', JSON.stringify({ url: request.url, method: request.method, headers: Object.keys(headers), bodyKeys: Object.keys(parsed), messageKeys: Array.isArray(parsed.messages) && parsed.messages[0] && typeof parsed.messages[0] === 'object' ? Object.keys(parsed.messages[0]) : [] }))
            } catch {
                console.info('responses conversation template body is not JSON')
            }
            window.postMessage({ source, type: 'conversation.request', url: request.url, method: request.method, headers, body }, '*')
        })
    }
    return pageFetch(request)
}

window.addEventListener('message', event => {
    const message = event.data as { source?: unknown; type?: unknown; requestId?: unknown; url?: unknown; method?: unknown; headers?: unknown; body?: unknown }
    if (message.source !== source || message.type !== 'conversation.invoke' || typeof message.requestId !== 'string' || typeof message.url !== 'string' || typeof message.method !== 'string' || typeof message.headers !== 'object' || message.headers === null || Array.isArray(message.headers) || typeof message.body !== 'string') return
    const requestId = message.requestId
    const controller = new AbortController()
    pageRequests.set(requestId, controller)
    for (const [key, value] of Object.entries(message.headers as Record<string, string>)) {
        try { new Headers([[key, value]]) } catch (error) {
            window.postMessage({ source, type: 'conversation.error', requestId, message: `ChatGPT 页面请求头无效 ${JSON.stringify(key)}: ${error instanceof Error ? error.message : String(error)}` }, '*')
            pageRequests.delete(requestId)
            return
        }
    }
    void pageFetch(message.url, {
        method: message.method,
        headers: message.headers as Record<string, string>,
        body: message.body,
        credentials: 'include',
        signal: controller.signal,
    }).then(async response => window.postMessage({ source, type: 'conversation.response', requestId, status: response.status, url: response.url, headers: Object.fromEntries(response.headers.entries()), body: await response.text() }, '*'))
        .catch(error => window.postMessage({ source, type: 'conversation.error', requestId, message: `${error instanceof Error ? error.message : String(error)} headers=${Object.keys(message.headers as Record<string, string>).join(',')}` }, '*'))
        .finally(() => pageRequests.delete(requestId))
})

window.addEventListener('message', event => {
    const message = event.data as { source?: unknown; type?: unknown; requestId?: unknown }
    if (message.source !== source || message.type !== 'conversation.cancel' || typeof message.requestId !== 'string') return
    pageRequests.get(message.requestId)?.abort()
})

window.addEventListener('message', event => {
    const message = event.data as { source?: unknown; type?: unknown; requestId?: unknown; seed?: unknown; difficulty?: unknown }
    if (message.source !== source || message.type !== 'sentinel.proof' || typeof message.requestId !== 'string' || typeof message.seed !== 'string' || typeof message.difficulty !== 'string') return
    const encode = (value: unknown): string => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value))))
    const choose = <T,>(values: T[]): T => values[Math.floor(Math.random() * values.length)]
    const hash = (value: string): string => {
        let state = 0x811c9dc5
        for (let index = 0; index < value.length; index += 1) state = Math.imul(state ^ value.charCodeAt(index), 0x01000193) >>> 0
        state ^= state >>> 16
        state = Math.imul(state, 0x85ebca6b) >>> 0
        state ^= state >>> 13
        state = Math.imul(state, 0xc2b2ae35) >>> 0
        state ^= state >>> 16
        return (state >>> 0).toString(16).padStart(8, '0')
    }
    const startedAt = performance.now()
    const fingerprint: unknown[] = [
        screen?.width + screen?.height,
        String(new Date()),
        (performance as Performance & { memory?: { jsHeapSizeLimit?: number } }).memory?.jsHeapSizeLimit ?? null,
        Math.random(),
        navigator.userAgent,
        choose(Array.from(document.scripts).map(script => script?.src).filter(Boolean)),
        (Array.from(document.scripts || []).map(script => script?.src?.match('c/[^/]*/_')).filter(match => match?.length)[0] ?? [])[0] ?? document.documentElement.getAttribute('data-build'),
        navigator.language,
        navigator.languages?.join(','),
        Math.random(),
        (() => {
            const key = choose(Object.keys(Object.getPrototypeOf(navigator)))
            try { return `${key}−${String(navigator[key as keyof Navigator])}` } catch { return key }
        })(),
        choose(Object.keys(document)),
        choose(Object.keys(window)),
        performance.now(),
        localStorage.getItem('oai-did') ?? '',
        [...new URLSearchParams(window.location.search).keys()].join(','),
        navigator.hardwareConcurrency,
        performance.timeOrigin,
        Number('ai' in window),
        Number('createPRNG' in window),
        Number('cache' in window),
        Number('data' in window),
        Number('solana' in window),
        Number('dump' in window),
        Number('InstallTrigger' in window),
    ]
    let solution: string | null = null
    for (let attempt = 0; attempt < 500_000; attempt += 1) {
        fingerprint[3] = attempt
        fingerprint[9] = Math.round(performance.now() - startedAt)
        const encoded = encode(fingerprint)
        if (hash(`${message.seed}${encoded}`).substring(0, message.difficulty.length) <= message.difficulty) {
            solution = `${encoded}~S`
            break
        }
    }
    window.postMessage({ source, type: 'sentinel.proof.response', requestId: message.requestId, proof: solution ? `gAAAAAB${solution}` : null }, '*')
})
