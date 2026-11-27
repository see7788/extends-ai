import { z } from 'zod'
import type { JsonValue, StoreMessage } from '../../../responses-kasmvnc-chrome/src/store.ts'

const honoOrigin = 'https://10010.pm2.13520521413.store'
const honoWebSocketOrigin = honoOrigin.replace(/^http/, 'ws')
const responseTextDelta = z.object({
    type: z.literal('response.output_text.delta'),
    responseId: z.string().min(1),
    delta: z.string(),
})
let socket: WebSocket | null = null
let heartbeat: number | undefined
let conduitToken: string | null = null
let capturedProtocol: { url: string; headers: Record<string, string>; body: string } | null = null
let capturedPrepare: { url: string; method: string; headers: Record<string, string>; body: string } | null = null
const generatedBodies = new Map<string, number>()
const requests = new Map<string, AbortController>()
const pageRequests = new Map<string, { resolve: (value: { status: number; url: string; headers: Record<string, string>; body: string }) => void; reject: (reason: Error) => void }>()
const pageProofRequests = new Map<string, { resolve: (value: string) => void; reject: (reason: Error) => void }>()

window.addEventListener('message', event => {
    const message = event.data as { source?: unknown; type?: unknown; url?: unknown; method?: unknown; status?: unknown; headers?: unknown; body?: unknown }
    if (message.source === 'responses-chrome-page-network' && message.type === 'conversation.prepare.request' && typeof message.url === 'string' && typeof message.method === 'string' && typeof message.headers === 'object' && message.headers !== null && !Array.isArray(message.headers) && typeof message.body === 'string') {
        capturedPrepare = { url: message.url, method: message.method, headers: message.headers as Record<string, string>, body: message.body }
        return
    }
    if (message.source === 'responses-chrome-page-network' && message.type === 'conversation.prepare.response' && typeof message.body === 'string') {
        try {
            const body = JSON.parse(message.body) as { conduit_token?: unknown }
            if (typeof body.conduit_token === 'string' && body.conduit_token) conduitToken = body.conduit_token
        } catch {
            conduitToken = null
        }
        return
    }
    if (message.source === 'responses-chrome-page-network' && message.type === 'conversation.response' && typeof (message as { requestId?: unknown }).requestId === 'string' && typeof (message as { status?: unknown }).status === 'number' && typeof (message as { url?: unknown }).url === 'string' && typeof (message as { headers?: unknown }).headers === 'object' && (message as { headers?: unknown }).headers !== null && typeof (message as { body?: unknown }).body === 'string') {
        const pending = pageRequests.get((message as { requestId: string }).requestId)
        if (pending) {
            pageRequests.delete((message as { requestId: string }).requestId)
            pending.resolve({ status: (message as { status: number }).status, url: (message as { url: string }).url, headers: (message as { headers: Record<string, string> }).headers, body: (message as { body: string }).body })
        }
        return
    }
    if (message.source === 'responses-chrome-page-network' && message.type === 'conversation.error' && typeof (message as { requestId?: unknown }).requestId === 'string') {
        const pending = pageRequests.get((message as { requestId: string }).requestId)
        if (pending) {
            pageRequests.delete((message as { requestId: string }).requestId)
            pending.reject(new Error(typeof (message as { message?: unknown }).message === 'string' ? (message as { message: string }).message : 'ChatGPT 页面请求失败'))
        }
        return
    }
    if (message.source === 'responses-chrome-page-network' && message.type === 'sentinel.proof.response' && typeof (message as { requestId?: unknown }).requestId === 'string') {
        const pending = pageProofRequests.get((message as { requestId: string }).requestId)
        if (pending) {
            pageProofRequests.delete((message as { requestId: string }).requestId)
            const proof = (message as { proof?: unknown }).proof
            if (typeof proof === 'string' && proof) pending.resolve(proof)
            else pending.reject(new Error('ChatGPT Web proof-of-work 未在页面环境中完成'))
        }
        return
    }
    if (message.source !== 'responses-chrome-page-network' || message.type !== 'conversation.request') return
    if (typeof message.url !== 'string' || !message.url.includes('/backend-api/f/conversation') || message.url.includes('/backend-api/f/conversation/prepare') || typeof message.headers !== 'object' || message.headers === null || Array.isArray(message.headers) || typeof message.body !== 'string') return
    const generatedAt = generatedBodies.get(`${message.url}|${message.body}`)
    if (generatedAt !== undefined) {
        if (Date.now() - generatedAt > 30_000) generatedBodies.delete(`${message.url}|${message.body}`)
        return
    }
    const headers = message.headers as Record<string, string>
    if (!capturedProtocol || Object.keys(headers).length >= Object.keys(capturedProtocol.headers).length) capturedProtocol = { url: message.url, headers, body: message.body }
    if (socket?.readyState === WebSocket.OPEN) send({ type: 'webchat.status', loggedIn: true, ready: capturedPrepare !== null })
})

chrome.runtime.onMessage.addListener((message: { source?: unknown; type?: unknown; url?: unknown; method?: unknown; headers?: unknown; body?: unknown }) => {
    if (message.source !== 'responses-chrome-debugger' || (message.type !== 'conversation.request' && message.type !== 'conversation.prepare.request') || typeof message.url !== 'string' || typeof message.method !== 'string' || typeof message.headers !== 'object' || message.headers === null || Array.isArray(message.headers) || typeof message.body !== 'string') return
    const generatedAt = generatedBodies.get(`${message.url}|${message.body}`)
    if (generatedAt !== undefined) {
        if (Date.now() - generatedAt > 30_000) generatedBodies.delete(`${message.url}|${message.body}`)
        return
    }
    if (message.type === 'conversation.request') {
        const headers = message.headers as Record<string, string>
        if (!capturedProtocol || Object.keys(headers).length >= Object.keys(capturedProtocol.headers).length) capturedProtocol = { url: message.url, headers, body: message.body }
    }
    else capturedPrepare = { url: message.url, method: message.method, headers: message.headers as Record<string, string>, body: message.body }
    if (socket?.readyState === WebSocket.OPEN) send({ type: 'webchat.status', loggedIn: true, ready: capturedPrepare !== null })
})

const invokePageRequest = (requestId: string, url: string, method: string, headers: Record<string, string>, body: string, signal: AbortSignal): Promise<{ status: number; url: string; headers: Record<string, string>; body: string }> => new Promise((resolve, reject) => {
    const abort = () => {
        pageRequests.delete(requestId)
        window.postMessage({ source: 'responses-chrome-page-network', type: 'conversation.cancel', requestId }, '*')
        reject(new Error('ChatGPT 页面请求已取消'))
    }
    signal.addEventListener('abort', abort, { once: true })
    pageRequests.set(requestId, {
        resolve: value => {
            signal.removeEventListener('abort', abort)
            resolve(value)
        },
        reject: reason => {
            signal.removeEventListener('abort', abort)
            reject(reason)
        },
    })
    if (url.includes('/backend-api/f/conversation')) generatedBodies.set(`${url}|${body}`, Date.now())
    window.postMessage({ source: 'responses-chrome-page-network', type: 'conversation.invoke', requestId, url, method, headers, body }, '*')
})

const invokePageProof = (requestId: string, seed: string, difficulty: string, signal: AbortSignal): Promise<string> => new Promise((resolve, reject) => {
    const abort = () => {
        pageProofRequests.delete(requestId)
        reject(new Error('ChatGPT Web proof-of-work 已取消'))
    }
    signal.addEventListener('abort', abort, { once: true })
    pageProofRequests.set(requestId, {
        resolve: value => {
            signal.removeEventListener('abort', abort)
            resolve(value)
        },
        reject: reason => {
            signal.removeEventListener('abort', abort)
            reject(reason)
        },
    })
    window.postMessage({ source: 'responses-chrome-page-network', type: 'sentinel.proof', requestId, seed, difficulty }, '*')
})

const reportWebChatStatus = async (): Promise<void> => {
    const response = await fetch('https://chatgpt.com/api/auth/session', { credentials: 'include' })
    if (!response.ok) throw new Error(`ChatGPT Web session check failed: ${response.status}`)
    const body = await response.json() as { user?: unknown }
    if (!body.user) {
        conduitToken = null
        send({ type: 'webchat.status', loggedIn: false, ready: false })
        return
    }
    const prepare = await fetch('https://chatgpt.com/backend-api/f/conversation/prepare', {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
            action: 'next',
            fork_from_shared_post: false,
            parent_message_id: 'client-created-root',
            model: 'auto',
            client_prepare_state: 'none',
            timezone_offset_min: new Date().getTimezoneOffset(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            conversation_mode: { kind: 'primary_assistant' },
            system_hints: [],
            partial_query: {
                id: crypto.randomUUID(),
                author: { role: 'user' },
                content: { content_type: 'text', parts: ['protocol check'] },
            },
            supports_buffering: true,
            supported_encodings: ['v1'],
            client_contextual_info: { app_name: 'chatgpt.com' },
        }),
    })
    if (!prepare.ok) throw new Error(`ChatGPT Web protocol check failed: ${prepare.status}`)
    const prepareBody = await prepare.json() as { conduit_token?: unknown }
    if (typeof prepareBody.conduit_token !== 'string' || !prepareBody.conduit_token) throw new Error('ChatGPT Web protocol check returned no conduit token')
    conduitToken = prepareBody.conduit_token
    send({ type: 'webchat.status', loggedIn: true, ready: capturedPrepare !== null })
}

const send = (message: StoreMessage['extension']['event']): void => {
    if (!socket || socket.readyState !== WebSocket.OPEN) throw new Error('Hono Extension WebSocket is not open')
    socket.send(JSON.stringify(message))
}

const findString = (value: unknown, keys: string[]): string | null => {
    if (Array.isArray(value)) {
        for (const item of value) {
            const found = findString(item, keys)
            if (found) return found
        }
        return null
    }
    if (!value || typeof value !== 'object') return null
    for (const [key, item] of Object.entries(value)) {
        if (keys.includes(key) && typeof item === 'string' && item) return item
        const found = findString(item, keys)
        if (found) return found
    }
    return null
}

const readSse = async (response: Response): Promise<unknown[]> => {
    if (!response.body) throw new Error('ChatGPT Web response body is empty')
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    const events: unknown[] = []
    let buffer = ''
    for (;;) {
        const chunk = await reader.read()
        buffer += decoder.decode(chunk.value ?? new Uint8Array(), { stream: !chunk.done })
        const lines = buffer.split(/\r?\n/)
        buffer = lines.pop() ?? ''
        for (const line of lines) {
            if (!line.startsWith('data:')) continue
            const data = line.slice(5).trim()
            if (!data || data === '[DONE]') continue
            events.push(JSON.parse(data))
        }
        if (chunk.done) break
    }
    return events
}

const handleRequest = async (command: Extract<StoreMessage['extension']['command'], { type: 'webchat.request' }>): Promise<void> => {
    const controller = new AbortController()
    const protocol = capturedProtocol
    const prepare = capturedPrepare
    requests.set(command.turnId, controller)
    try {
        const body = command.request.body && typeof command.request.body === 'object' && !Array.isArray(command.request.body)
            ? command.request.body as { input?: JsonValue; model?: JsonValue; tools?: JsonValue }
            : {}
        const capturedIdentityHeaders = Object.fromEntries(Object.entries(protocol?.headers ?? prepare?.headers ?? {}).filter(([key]) => !key.toLowerCase().startsWith('openai-sentinel-') && key.toLowerCase() !== 'content-length'))
        const conversation = command.request.conversationId
            ? await fetch(`https://chatgpt.com/backend-api/conversation/${encodeURIComponent(command.request.conversationId)}?include_model_switcher_metadata=false`, { headers: capturedIdentityHeaders, credentials: 'include', signal: controller.signal }).then(async response => {
                if (!response.ok) throw new Error(`ChatGPT conversation read failed: ${response.status}`)
                return await response.json() as unknown
            })
            : null
        const tools = Array.isArray(body.tools)
            ? body.tools.filter(item => item && typeof item === 'object' && !Array.isArray(item)).map(item => item as { name?: unknown; description?: unknown; parameters?: unknown })
            : []
        const parts = typeof body.input === 'string'
            ? [body.input]
            : Array.isArray(body.input)
                ? body.input.map(item => item && typeof item === 'object' && !Array.isArray(item) && typeof (item as { text?: unknown }).text === 'string' ? (item as { text: string }).text : JSON.stringify(item))
                : [JSON.stringify(body.input ?? '')]
        const requestHeaders: Record<string, string> = { accept: 'text/event-stream', 'content-type': 'application/json', 'x-oai-mcp-form-version': '2' }
        const templateBody = protocol ? JSON.parse(protocol.body) as Record<string, JsonValue> : null
        const templateMessages = templateBody && Array.isArray(templateBody.messages) ? templateBody.messages : []
        const templateMessage = templateMessages[0] && typeof templateMessages[0] === 'object' && !Array.isArray(templateMessages[0]) ? templateMessages[0] as Record<string, JsonValue> : null
        const requestBody = templateBody && templateMessage ? {
            ...Object.fromEntries(Object.entries(templateBody).filter(([key]) => key !== 'conversation_id')),
            action: 'next',
            client_prepare_state: typeof templateBody.client_prepare_state === 'string' ? templateBody.client_prepare_state : 'success',
            ...(command.request.conversationId ? { conversation_id: command.request.conversationId } : {}),
            parent_message_id: command.request.conversationId ? findString(conversation, ['current_node']) ?? String(templateBody.parent_message_id ?? crypto.randomUUID()) : String(templateBody.parent_message_id ?? crypto.randomUUID()),
            model: typeof templateBody.model === 'string' && templateBody.model ? templateBody.model : typeof body.model === 'string' && body.model ? body.model : 'auto',
            messages: [{
                ...templateMessage,
                id: crypto.randomUUID(),
                content: {
                    ...(templateMessage.content && typeof templateMessage.content === 'object' && !Array.isArray(templateMessage.content) ? templateMessage.content as Record<string, JsonValue> : {}),
                    content_type: 'text',
                    parts,
                },
            }],
        } : {
            action: 'next',
            ...(command.request.conversationId ? { conversation_id: command.request.conversationId } : {}),
            parent_message_id: command.request.conversationId ? findString(conversation, ['current_node']) ?? crypto.randomUUID() : crypto.randomUUID(),
            model: typeof body.model === 'string' && body.model ? body.model : 'auto',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timezone_offset_min: new Date().getTimezoneOffset(),
            conversation_origin: 'chat',
            client_contextual_info: { app_name: 'chatgpt.com', app_surface: 'codex_browser' },
            ...(tools.length === 0 ? {} : {
                local_function_names: tools.map(tool => typeof tool.name === 'string' ? tool.name : '').filter(Boolean),
                local_function_signatures: Object.fromEntries(tools.map(tool => [String(tool.name ?? ''), {
                    name: String(tool.name ?? ''),
                    description: typeof tool.description === 'string' ? tool.description : '',
                    parameters: tool.parameters ?? { type: 'object', properties: {} },
                }])),
            }),
            messages: [{
                id: crypto.randomUUID(),
                author: { role: 'user' },
                content: { content_type: 'text', parts },
                metadata: {},
            }],
        }
        if (prepare) {
            const prepareTemplate = JSON.parse(prepare.body) as Record<string, JsonValue>
            const preparePartialQuery = prepareTemplate.partial_query && typeof prepareTemplate.partial_query === 'object' && !Array.isArray(prepareTemplate.partial_query)
                ? { ...prepareTemplate.partial_query as Record<string, JsonValue>, id: crypto.randomUUID(), content: { content_type: 'text', parts } }
                : { id: crypto.randomUUID(), author: { role: 'user' }, content: { content_type: 'text', parts } }
            const prepareResponse = await invokePageRequest(`${command.turnId}:prepare`, prepare.url, prepare.method, { ...prepare.headers, accept: 'application/json', 'content-type': 'application/json', 'x-oai-mcp-form-version': '2' }, JSON.stringify({ ...prepareTemplate, partial_query: preparePartialQuery, client_prepare_state: 'none' }), controller.signal)
            if (prepareResponse.status < 200 || prepareResponse.status >= 300) throw new Error(`ChatGPT Web prepare failed: ${prepareResponse.status}`)
            const prepareBody = JSON.parse(prepareResponse.body) as { conduit_token?: unknown }
            if (typeof prepareBody.conduit_token !== 'string' || !prepareBody.conduit_token) throw new Error('ChatGPT Web prepare returned no conduit token')
            conduitToken = prepareBody.conduit_token
            if (protocol?.headers['x-conduit-token'] || prepare?.headers['x-conduit-token']) requestHeaders['x-conduit-token'] = conduitToken
            const preparedState = findString(prepareBody, ['client_prepare_state'])
            if (preparedState && typeof requestBody === 'object' && !Array.isArray(requestBody) && 'client_prepare_state' in requestBody) requestBody.client_prepare_state = preparedState
        }
        const encodeSentinel = (value: unknown): string => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value))))
        const chooseSentinel = <T,>(values: T[]): T => values[Math.floor(Math.random() * values.length)]
        const sentinelStartedAt = performance.now()
        const sentinelFingerprint: unknown[] = [
            screen?.width + screen?.height,
            String(new Date()),
            (performance as Performance & { memory?: { jsHeapSizeLimit?: number } }).memory?.jsHeapSizeLimit ?? null,
            Math.random(),
            navigator.userAgent,
            chooseSentinel(Array.from(document.scripts).map(script => script?.src).filter(Boolean)),
            (Array.from(document.scripts || []).map(script => script?.src?.match('c/[^/]*/_')).filter(match => match?.length)[0] ?? [])[0] ?? document.documentElement.getAttribute('data-build'),
            navigator.language,
            navigator.languages?.join(','),
            Math.random(),
            (() => {
                const key = chooseSentinel(Object.keys(Object.getPrototypeOf(navigator)))
                try { return `${key}−${String(navigator[key as keyof Navigator])}` } catch { return key }
            })(),
            chooseSentinel(Object.keys(document)),
            chooseSentinel(Object.keys(window)),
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
        sentinelFingerprint[3] = 1
        sentinelFingerprint[9] = performance.now() - sentinelStartedAt
        const sentinelResponse = await invokePageRequest(`${command.turnId}:sentinel`, 'https://chatgpt.com/backend-api/sentinel/chat-requirements/prepare', 'POST', { ...capturedIdentityHeaders, accept: 'application/json', 'content-type': 'application/json' }, JSON.stringify({ p: `gAAAAAC${encodeSentinel(sentinelFingerprint)}` }), controller.signal)
        if (sentinelResponse.status < 200 || sentinelResponse.status >= 300) throw new Error(`ChatGPT Web sentinel prepare failed: ${sentinelResponse.status}`)
        const sentinelBody = JSON.parse(sentinelResponse.body) as { token?: unknown; prepare_token?: unknown; proofToken?: unknown; proof_token?: unknown; proofofwork?: JsonValue; turnstileToken?: unknown; turnstile_token?: unknown; turnstile?: JsonValue }
        let sentinelToken = typeof sentinelBody.token === 'string' ? sentinelBody.token : null
        let proofToken = typeof sentinelBody.proofToken === 'string' ? sentinelBody.proofToken : typeof sentinelBody.proof_token === 'string' ? sentinelBody.proof_token : null
        let turnstileToken = typeof sentinelBody.turnstileToken === 'string' ? sentinelBody.turnstileToken : typeof sentinelBody.turnstile_token === 'string' ? sentinelBody.turnstile_token : null
        if (!sentinelToken && typeof sentinelBody.prepare_token === 'string') {
            if (!proofToken && sentinelBody.proofofwork && typeof sentinelBody.proofofwork === 'object' && !Array.isArray(sentinelBody.proofofwork)) {
                const proof = sentinelBody.proofofwork as { required?: unknown; seed?: unknown; difficulty?: unknown }
                if (proof.required === true) {
                    if (typeof proof.seed !== 'string' || typeof proof.difficulty !== 'string') throw new Error('ChatGPT Web proof-of-work 参数无效')
                    proofToken = await invokePageProof(`${command.turnId}:proof`, proof.seed, proof.difficulty, controller.signal)
                }
            }
            const finalizeResponse = await invokePageRequest(`${command.turnId}:sentinel-finalize`, 'https://chatgpt.com/backend-api/sentinel/chat-requirements/finalize', 'POST', { ...capturedIdentityHeaders, accept: 'application/json', 'content-type': 'application/json' }, JSON.stringify({ prepare_token: sentinelBody.prepare_token, proofofwork: proofToken, turnstile: sentinelBody.turnstile ?? undefined }), controller.signal)
            if (finalizeResponse.status < 200 || finalizeResponse.status >= 300) throw new Error(`ChatGPT Web sentinel finalize failed: ${finalizeResponse.status}`)
            const finalizedBody = JSON.parse(finalizeResponse.body) as { token?: unknown; proofToken?: unknown; proof_token?: unknown; turnstileToken?: unknown; turnstile_token?: unknown }
            sentinelToken = typeof finalizedBody.token === 'string' ? finalizedBody.token : null
            proofToken = typeof finalizedBody.proofToken === 'string' ? finalizedBody.proofToken : typeof finalizedBody.proof_token === 'string' ? finalizedBody.proof_token : proofToken
            turnstileToken = typeof finalizedBody.turnstileToken === 'string' ? finalizedBody.turnstileToken : typeof finalizedBody.turnstile_token === 'string' ? finalizedBody.turnstile_token : turnstileToken
        }
        if (!sentinelToken) throw new Error('ChatGPT Web sentinel prepare returned no requirements token')
        if (typeof sentinelBody.prepare_token === 'string' && sentinelBody.prepare_token) requestHeaders['OpenAI-Sentinel-Chat-Requirements-Prepare-Token'] = sentinelBody.prepare_token
        else requestHeaders['OpenAI-Sentinel-Chat-Requirements-Token'] = sentinelToken
        if (proofToken) requestHeaders['OpenAI-Sentinel-Proof-Token'] = proofToken
        if (turnstileToken) requestHeaders['OpenAI-Sentinel-Turnstile-Token'] = turnstileToken
        const response = await invokePageRequest(command.turnId, protocol?.url ?? 'https://chatgpt.com/backend-api/f/conversation', command.request.method, { ...capturedIdentityHeaders, ...requestHeaders }, JSON.stringify(requestBody), controller.signal)
        if (response.status === 401 || response.url.includes('/auth/login')) {
            send({ type: 'webchat.failed', topicId: command.topicId, turnId: command.turnId, requestId: command.request.requestId, code: 'chatgpt_not_logged_in', message: '需要在 chatgpt.com 登录' })
            return
        }
        if (response.status < 200 || response.status >= 300) {
            const detail = response.body
            const requestPath = new URL(protocol?.url ?? 'https://chatgpt.com/').pathname
            const responsePath = new URL(response.url).pathname
            const summaryBody = requestBody as unknown as Record<string, JsonValue>
            const summaryMessages = Array.isArray(summaryBody.messages) ? summaryBody.messages : []
            const templateBody = protocol ? JSON.parse(protocol.body) as Record<string, JsonValue> : null
            const templateMessages = templateBody && Array.isArray(templateBody.messages) ? templateBody.messages : []
            const bodyDifferenceKeys = templateBody ? [...new Set([...Object.keys(templateBody), ...Object.keys(summaryBody)])].filter(key => JSON.stringify(templateBody[key]) !== JSON.stringify(summaryBody[key])) : []
            const requestSummary = JSON.stringify({ keys: Object.keys(summaryBody), action: summaryBody.action, conversation_id: summaryBody.conversation_id, parent_message_id: summaryBody.parent_message_id, messageCount: summaryMessages.length, messageKeys: summaryMessages[0] && typeof summaryMessages[0] === 'object' && !Array.isArray(summaryMessages[0]) ? Object.keys(summaryMessages[0]) : [], templateAction: templateBody?.action, templateConversationId: templateBody?.conversation_id, templateParentMessageId: templateBody?.parent_message_id, templateMessageCount: templateMessages.length, templateMessageKeys: templateMessages[0] && typeof templateMessages[0] === 'object' && !Array.isArray(templateMessages[0]) ? Object.keys(templateMessages[0]) : [], bodyDifferenceKeys, headerKeys: Object.keys(requestHeaders).sort(), capturedUrl: protocol?.url, capturedHeaderKeys: protocol ? Object.keys(protocol.headers).sort() : [], capturedHasAuthorization: Boolean(protocol?.headers.authorization), capturedHasAccountId: Boolean(protocol?.headers['chatgpt-account-id']), capturedTargetPath: protocol?.headers['x-openai-target-path'], capturedTargetRoute: protocol?.headers['x-openai-target-route'], prepareHeaderKeys: prepare ? Object.keys(prepare.headers).sort() : [] })
            send({ type: 'webchat.failed', topicId: command.topicId, turnId: command.turnId, requestId: command.request.requestId, code: `chatgpt_http_failed_${response.status}_request=${requestPath}_response=${responsePath}_body=${requestSummary}_${detail.slice(0, 120)}`, message: 'ChatGPT Web 当前不可用，请稍后重试' })
            return
        }
        const events = await readSse(new Response(response.body, { status: response.status }))
        let conversationId = findString(events, ['conversation_id', 'conversationId']) ?? response.headers['x-conversation-id'] ?? response.headers['conversation-id'] ?? command.request.conversationId
        if (!conversationId) {
            const conversationsResponse = await fetch('https://chatgpt.com/backend-api/conversations?offset=0&limit=20&order=updated', { credentials: 'include', signal: controller.signal })
            if (conversationsResponse.ok) {
                const conversationsBody = await conversationsResponse.json() as unknown
                const conversations = Array.isArray(conversationsBody)
                    ? conversationsBody
                    : conversationsBody && typeof conversationsBody === 'object' && !Array.isArray(conversationsBody) && Array.isArray((conversationsBody as { items?: unknown }).items)
                        ? (conversationsBody as { items: unknown[] }).items
                        : []
                const inputTitle = parts.join(' ').trim()
                const candidate = conversations.find(item => item && typeof item === 'object' && !Array.isArray(item) && typeof (item as { title?: unknown }).title === 'string' && ((item as { title: string }).title.includes(inputTitle) || inputTitle.includes((item as { title: string }).title)))
                if (candidate) {
                    const candidateId = findString(candidate, ['conversation_id', 'id'])
                    if (candidateId) conversationId = candidateId
                }
            }
        }
        let title = findString(events, ['title'])
        if (!title && conversationId) {
            const detailResponse = await fetch(`https://chatgpt.com/backend-api/conversation/${encodeURIComponent(conversationId)}?include_model_switcher_metadata=false`, { credentials: 'include', signal: controller.signal })
            if (detailResponse.ok) title = findString(await detailResponse.json(), ['title'])
        }
        if (!title) title = parts.join(' ').slice(0, 80) || '新建话题'
        if (!conversationId || !title) {
            send({ type: 'webchat.failed', topicId: command.topicId, turnId: command.turnId, requestId: command.request.requestId, code: `chatgpt_response_invalid_headers=${Object.keys(response.headers).sort().join(',')}_eventKeys=${events.slice(-5).map(event => event && typeof event === 'object' && !Array.isArray(event) ? Object.keys(event).sort().join('|') : typeof event).join(';')}_conversationId=${Boolean(conversationId)}_conversationTypes=${events.map(event => event && typeof event === 'object' && !Array.isArray(event) && 'conversation_id' in event ? typeof (event as { conversation_id?: unknown }).conversation_id : '-').join(',')}`, message: 'ChatGPT Web 响应格式异常，请稍后重试' })
            return
        }
        const text = findString(events, ['text', 'content', 'parts', 'v'])
        if (!text) {
            send({ type: 'webchat.failed', topicId: command.topicId, turnId: command.turnId, requestId: command.request.requestId, code: `chatgpt_response_invalid_headers=${Object.keys(response.headers).sort().join(',')}_eventKeys=${events.slice(-5).map(event => event && typeof event === 'object' && !Array.isArray(event) ? Object.keys(event).sort().join('|') : typeof event).join(';')}`, message: 'ChatGPT Web 响应格式异常，请稍后重试' })
            return
        }
        const message = responseTextDelta.parse({ type: 'response.output_text.delta', responseId: command.request.requestId, delta: text }) as JsonValue
        send({ type: 'webchat.response', topicId: command.topicId, turnId: command.turnId, requestId: command.request.requestId, conversationId, title, message })
    } catch (error) {
        if (!controller.signal.aborted) send({ type: 'webchat.failed', topicId: command.topicId, turnId: command.turnId, requestId: command.request.requestId, code: 'chatgpt_request_failed', message: error instanceof Error ? error.message : String(error) })
    } finally {
        requests.delete(command.turnId)
    }
}

const connect = async (): Promise<void> => {
    const response = await fetch(`${honoOrigin}/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'login', account: '123', password: '123' }),
    })
    if (!response.ok) throw new Error(`Hono Extension login failed: ${response.status}`)
    const login = await response.json() as StoreMessage['auth']['response']
    if (login.type !== 'login.success') throw new Error('message' in login ? login.message : login.type)
    const next = new WebSocket(`${honoWebSocketOrigin}/ws/extension?access_token=${encodeURIComponent(login.accessToken)}`)
    socket = next
    next.onopen = () => {
        send({ type: 'extension.hello', extensionId: chrome.runtime.id })
        chrome.runtime.sendMessage({ type: 'extension.attach' }).catch(() => undefined)
        void reportWebChatStatus().catch(error => send({ type: 'extension.error', code: 'chatgpt_session_check_failed', message: error instanceof Error ? error.message : String(error) }))
        heartbeat = window.setInterval(() => {
            send({ type: 'extension.heartbeat', extensionId: chrome.runtime.id, at: Date.now() })
            void reportWebChatStatus().catch(error => send({ type: 'extension.error', code: 'chatgpt_session_check_failed', message: error instanceof Error ? error.message : String(error) }))
        }, 15_000)
    }
    next.onmessage = event => {
        const command = JSON.parse(String(event.data)) as StoreMessage['extension']['command']
        if (command.type === 'webchat.request') void handleRequest(command)
        if (command.type === 'webchat.cancel') {
            requests.get(command.turnId)?.abort()
            window.postMessage({ source: 'responses-chrome-page-network', type: 'conversation.cancel', requestId: command.turnId }, '*')
        }
    }
    next.onclose = () => {
        if (heartbeat !== undefined) window.clearInterval(heartbeat)
        heartbeat = undefined
        socket = null
        for (const controller of requests.values()) controller.abort()
        requests.clear()
        window.setTimeout(() => void connect(), 3_000)
    }
}

void connect()
