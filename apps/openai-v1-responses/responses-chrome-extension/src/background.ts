const attachedTabs = new Set<number>()
const requestHeaders = new Map<string, Record<string, string>>()
const pendingRequests = new Map<string, { tabId: number; type: 'conversation.request' | 'conversation.prepare.request'; url: string; method: string; body: string }>()

const sendToTab = (tabId: number, message: Record<string, unknown>) => {
    void chrome.tabs.sendMessage(tabId, message).catch(() => undefined)
}

chrome.runtime.onMessage.addListener((message: { type?: unknown }, sender) => {
    if (message.type !== 'extension.attach' || typeof sender.tab?.id !== 'number') return
    const tabId = sender.tab.id
    if (attachedTabs.has(tabId)) return
    chrome.debugger.attach({ tabId }, '1.3', () => {
        if (chrome.runtime.lastError) {
            sendToTab(tabId, { source: 'responses-chrome-debugger', type: 'debugger.error', message: chrome.runtime.lastError.message ?? 'Debugger attach failed' })
            return
        }
        attachedTabs.add(tabId)
        chrome.debugger.sendCommand({ tabId }, 'Network.enable', {}, () => {
            if (chrome.runtime.lastError) sendToTab(tabId, { source: 'responses-chrome-debugger', type: 'debugger.error', message: chrome.runtime.lastError.message ?? 'Network enable failed' })
        })
    })
})

chrome.debugger.onEvent.addListener((source, method, params?: { requestId?: string; request?: { url?: string; method?: string; headers?: Record<string, string>; postData?: string }; headers?: Record<string, string> }) => {
    if (!params) return
    if (typeof source.tabId !== 'number' || !attachedTabs.has(source.tabId) || typeof params.requestId !== 'string') return
    if (method === 'Network.requestWillBeSentExtraInfo' && params.requestId && params.headers) {
        requestHeaders.set(params.requestId, { ...requestHeaders.get(params.requestId), ...params.headers })
        const pending = pendingRequests.get(params.requestId)
        if (pending) {
            pendingRequests.delete(params.requestId)
            const headers = Object.fromEntries(Object.entries({ ...requestHeaders.get(params.requestId), ...params.headers }).filter(([key]) => /^[A-Za-z0-9][A-Za-z0-9-]*$/.test(key) && key.toLowerCase() !== 'cookie'))
            sendToTab(pending.tabId, { source: 'responses-chrome-debugger', type: pending.type, url: pending.url, method: pending.method, headers, body: pending.body })
        }
        return
    }
    if (method !== 'Network.requestWillBeSent' || !params.request || typeof params.request.url !== 'string' || params.request.method !== 'POST' || typeof params.request.postData !== 'string') return
    const request = params.request
    const url = request.url as string
    const requestId = params.requestId as string
    const requestMethod = request.method as string
    const requestBody = request.postData as string
    const type = url.includes('/backend-api/f/conversation/prepare') ? 'conversation.prepare.request' : url.includes('/backend-api/f/conversation') ? 'conversation.request' : null
    if (!type) return
    pendingRequests.set(requestId, { tabId: source.tabId, type, url, method: requestMethod, body: requestBody })
    setTimeout(() => {
        const pending = pendingRequests.get(requestId)
        if (!pending) return
        pendingRequests.delete(requestId)
        const headers = Object.fromEntries(Object.entries({ ...requestHeaders.get(requestId), ...request.headers }).filter(([key]) => /^[A-Za-z0-9][A-Za-z0-9-]*$/.test(key) && key.toLowerCase() !== 'cookie'))
        sendToTab(pending.tabId, { source: 'responses-chrome-debugger', type: pending.type, url: pending.url, method: pending.method, headers, body: pending.body })
    }, 500)
})

chrome.debugger.onDetach.addListener(source => {
    if (typeof source.tabId !== 'number') return
    attachedTabs.delete(source.tabId)
})
