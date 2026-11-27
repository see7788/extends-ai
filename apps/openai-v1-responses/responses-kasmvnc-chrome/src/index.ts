import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { serve } from '@hono/node-server'
import { createNodeWebSocket } from '@hono/node-ws'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { sign, verify } from 'hono/jwt'
import { z } from 'zod'
import { createStore } from 'zustand/vanilla'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { WSContext } from 'hono/ws'
import type { JsonValue, Store, StoreMessage, UserId } from './store.ts'

const app = new Hono<{ Variables: { userId: UserId } }>()
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app })
const port = Number(process.env.PORT ?? 10010)
const jwtSecret = process.env.JWT_SECRET
if (!jwtSecret) throw new Error('JWT_SECRET is required')
const persistencePath = resolve(process.cwd(), '.log', 'responses-kasmvnc-chrome-store.json')

mkdirSync(dirname(persistencePath), { recursive: true })

const store = createStore<Store>()(persist<Store>(
    () => ({
        lifecycle: 'ready',
        users: {
            1: {
                account: '123',
                password: '123',
                presence: { state: 'offline', onlineAt: null, offlineAt: null, lastSeenAt: null },
                kasmvnc: { id: null, address: null, state: 'stopped' },
                chrome: { profileId: null, tabId: null, ready: false },
                extension: { extensionId: null, socket: null, state: 'stopped', lastHeartbeatAt: null },
                webchat: { loggedIn: false, ready: false },
                codex: false,
                codexTopics: {},
                topics: {},
                topicSelections: {},
                activeRequests: {},
            },
        },
    } as Store),
    {
        name: 'responses-kasmvnc-chrome-store',
        storage: createJSONStorage(() => ({
            getItem: () => existsSync(persistencePath) ? readFileSync(persistencePath, 'utf8') : null,
            setItem: (_name, value) => writeFileSync(persistencePath, value, 'utf8'),
            removeItem: () => writeFileSync(persistencePath, '', 'utf8'),
        })),
        partialize: state => ({ users: Object.fromEntries(Object.entries(state.users).map(([id, user]) => [id, { topics: user.topics }])) }) as unknown as Store,
        merge: (persisted, current) => ({
            ...current,
            users: Object.fromEntries(Object.entries(current.users).map(([id, user]) => [id, {
                ...user,
                topics: (persisted as Partial<Store>).users?.[Number(id)]?.topics ?? user.topics,
            }])) as Store['users'],
        }),
    },
))

const codexConnections = new Map<string, { userId: UserId, socket: WSContext }>()
const extensionConnections = new Map<UserId, { connectionId: string, socket: WSContext }>()
const statusConnections = new Map<UserId, Set<WSContext>>()

const updateUser = (userId: UserId, update: (user: Store['users'][UserId]) => Store['users'][UserId]) => {
    store.setState(current => ({ users: { ...current.users, [userId]: update(current.users[userId]) } }))
}

const getHealth = () => ({
    lifecycle: store.getState().lifecycle,
    users: Object.fromEntries(Object.entries(store.getState().users).map(([id, user]) => [id, {
        workflow: (() => {
            const completed = user.kasmvnc.state !== 'ready'
                ? 1
                : !user.chrome.ready
                    ? 3
                    : user.extension.state !== 'ready'
                        ? 4
                        : !user.extension.lastHeartbeatAt
                            ? 6
                            : !user.webchat.loggedIn
                                ? 7
                                : !user.webchat.ready
                                    ? 8
                                    : !user.codex
                                        ? 9
                                        : !Object.values(user.codexTopics).some(topicId => typeof topicId === 'string')
                                            ? 13
                                            : Object.keys(user.activeRequests).length > 0
                                                ? Object.values(user.activeRequests).some(request => request.state === 'streaming') ? 18 : 17
                                                : Object.keys(user.topics).length > 0
                                                    ? 19
                                                    : 14
            return {
                completed,
                current: Math.min(completed, 18),
                description: completed >= 19
                    ? '十九个步骤已完成'
                    : completed === 8
                        ? 'ChatGPT 已登录，等待页面协议和 Network 监听就绪'
                        : completed === 9
                            ? 'WebChat 已就绪，等待 Codex 连接'
                            : completed === 13
                                ? 'Codex 已连接，等待话题选择'
                                : completed === 14
                                    ? '话题已选择，等待 Codex Turn'
                                    : completed === 17
                                        ? '请求已转发，等待 WebChat 流'
                                        : completed === 18
                                            ? 'WebChat 正在流式响应'
                                            : '服务端正在推进流程',
            }
        })(),
        presence: user.presence,
        kasmvnc: user.kasmvnc,
        chrome: user.chrome,
        extension: { extensionId: user.extension.extensionId, state: user.extension.state, lastHeartbeatAt: user.extension.lastHeartbeatAt },
        webchat: user.webchat,
        codex: user.codex,
        codexTopicSelected: Object.values(user.codexTopics).some(topicId => typeof topicId === 'string'),
        topics: Object.keys(user.topics).length,
        activeRequests: Object.keys(user.activeRequests).length,
        activeRequestStates: Object.values(user.activeRequests).map(request => request.state),
    }]))
})

const broadcastStatus = () => {
    const message = JSON.stringify({ type: 'status.snapshot', health: getHealth() })
    for (const sockets of statusConnections.values()) for (const socket of sockets) socket.send(message)
}

store.subscribe(() => broadcastStatus())

app.use('*', cors({ origin: origin => ['http://localhost:10011', 'https://10011.pm2.13520521413.store', 'https://10014.pm2.13520521413.store', 'https://chatgpt.com', 'https://www.chatgpt.com'].includes(origin ?? '') ? origin : 'http://localhost:10011', credentials: true }))

const sendCodex = (connectionId: string, message: StoreMessage['codex']['server']) => {
    codexConnections.get(connectionId)?.socket.send(JSON.stringify(message))
}

const sendCodexText = (connectionId: string, responseId: string, text: string) => {
    sendCodex(connectionId, { type: 'response.created', requestId: responseId, responseId })
    sendCodex(connectionId, { type: 'response.output_text.delta', responseId, delta: text })
    sendCodex(connectionId, { type: 'response.completed', responseId })
}

const sendResponsesCreated = (connectionId: string, responseId: string, model = 'chatgpt-web') => {
    sendCodex(connectionId, { type: 'response.created', response: { id: responseId, object: 'response', status: 'in_progress', model, output: [] } } as never)
}

const sendResponsesResult = (connectionId: string, responseId: string, text: string) => {
    const itemId = `msg_${responseId}`
    sendCodex(connectionId, { type: 'response.output_item.added', output_index: 0, item: { id: itemId, type: 'message', role: 'assistant', content: [] } } as never)
    sendCodex(connectionId, { type: 'response.content_part.added', item_id: itemId, output_index: 0, content_index: 0, part: { type: 'output_text', text: '', annotations: [] } } as never)
    sendCodex(connectionId, { type: 'response.output_text.delta', item_id: itemId, output_index: 0, content_index: 0, delta: text } as never)
    sendCodex(connectionId, { type: 'response.output_text.done', item_id: itemId, output_index: 0, content_index: 0, text } as never)
    sendCodex(connectionId, { type: 'response.content_part.done', item_id: itemId, output_index: 0, content_index: 0, part: { type: 'output_text', text, annotations: [] } } as never)
    sendCodex(connectionId, { type: 'response.output_item.done', output_index: 0, item: { id: itemId, type: 'message', role: 'assistant', content: [{ type: 'output_text', text, annotations: [] }] } } as never)
    sendCodex(connectionId, { type: 'response.completed', response: { id: responseId, object: 'response', status: 'completed', model: 'chatgpt-web', output: [{ id: itemId, type: 'message', role: 'assistant', content: [{ type: 'output_text', text, annotations: [] }] }] } } as never)
}

const sendResponsesText = (connectionId: string, responseId: string, text: string) => {
    sendResponsesCreated(connectionId, responseId)
    sendResponsesResult(connectionId, responseId, text)
}

const getUserId = async (token: string | undefined) => {
    if (!token) return null
    try {
        const payload = await verify(token, jwtSecret, 'HS256')
        const userId = Number(payload.sub)
        return Number.isInteger(userId) && store.getState().users[userId] ? userId : null
    } catch { return null }
}

const loginSchema = z.object({ type: z.literal('login'), account: z.string(), password: z.string() })
const refreshJwtSchema = z.string().min(1)

app.get('/health', c => c.json(getHealth()))

app.post('/auth/login', async c => {
    const parsed = loginSchema.safeParse(await c.req.json())
    if (!parsed.success) return c.json<StoreMessage['auth']['response']>({ type: 'login.failed', code: 'invalid_request', message: '登录参数格式错误，请重新输入' }, 400)
    const body = parsed.data
    const entry = Object.entries(store.getState().users).find(([, user]) => user.account === body.account && user.password === body.password)
    if (!entry) return c.json<StoreMessage['auth']['response']>({ type: 'login.failed', code: 'invalid_credentials', message: '账号或密码错误，请重新输入' }, 401)
    const userId = Number(entry[0])
    const now = Math.floor(Date.now() / 1000)
    const expiresAt = now + 3600
    const accessToken = await sign({ sub: String(userId), exp: expiresAt }, jwtSecret)
    const refreshJwt = await sign({ sub: String(userId), kind: 'refresh', exp: now + 30 * 24 * 3600 }, jwtSecret)
    setCookie(c, 'access_token', accessToken, { httpOnly: true, sameSite: 'Lax', secure: true, path: '/', ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}) })
    return c.json<StoreMessage['auth']['response']>({ type: 'login.success', userId, accessToken, refreshJwt, expiresAt })
})

app.post('/refreshJwt', async c => {
    const raw = await c.req.text()
    let token = raw.trim()
    try {
        const parsedJson = JSON.parse(token)
        if (typeof parsedJson === 'string') token = parsedJson
    } catch { token = raw.trim() }
    const parsed = refreshJwtSchema.safeParse(token)
    if (!parsed.success) return c.text('refreshJwt 格式错误，请重新登录', 400)
    try {
        const payload = await verify(parsed.data, jwtSecret, 'HS256')
        if (payload.kind !== 'refresh') return c.text('refreshJwt 无效，请重新登录', 401)
        const userId = Number(payload.sub)
        if (!Number.isInteger(userId) || !store.getState().users[userId]) return c.text('用户不存在，请重新登录', 401)
        return c.text(await sign({ sub: String(userId), exp: Math.floor(Date.now() / 1000) + 3600 }, jwtSecret))
    } catch {
        return c.text('refreshJwt 已过期，请重新登录', 401)
    }
})

app.post('/auth/logout', c => {
    deleteCookie(c, 'access_token', { path: '/' })
    if (process.env.COOKIE_DOMAIN) deleteCookie(c, 'access_token', { path: '/', domain: process.env.COOKIE_DOMAIN })
    return c.json<StoreMessage['auth']['response']>({ type: 'logout.success' })
})

app.get('/auth/session', async c => {
    const userId = await getUserId(getCookie(c, 'access_token') ?? c.req.header('Authorization')?.replace(/^Bearer\s+/i, '') ?? c.req.query('access_token'))
    if (!userId) return c.json({ type: 'session.missing' }, 401)
    return c.json({ type: 'session.success', userId })
})

app.get('/auth/check', async c => {
    const userId = await getUserId(getCookie(c, 'access_token') ?? c.req.header('Authorization')?.replace(/^Bearer\s+/i, '') ?? c.req.query('access_token'))
    if (!userId) return c.body(null, 401)
    c.header('X-Auth-User', String(userId))
    return c.body(null, 204)
})

app.use('/ws/*', async (c, next) => {
    const token = getCookie(c, 'access_token') ?? c.req.header('Authorization')?.replace(/^Bearer\s+/i, '') ?? c.req.query('access_token')
    const userId = await getUserId(token)
    if (!userId) return c.json({ type: 'error', code: 'unauthorized', message: '请重新登录' }, 401)
    c.set('userId', userId)
    await next()
})

app.get('/ws/status', upgradeWebSocket(c => {
    const userId = c.get('userId')
    return {
        onOpen: (_event, socket) => {
            const sockets = statusConnections.get(userId) ?? new Set<WSContext>()
            sockets.add(socket)
            statusConnections.set(userId, sockets)
            socket.send(JSON.stringify({ type: 'status.snapshot', health: getHealth() }))
        },
        onClose: (_event, socket) => {
            const sockets = statusConnections.get(userId)
            sockets?.delete(socket)
            if (sockets?.size === 0) statusConnections.delete(userId)
        },
        onError: (_event, socket) => {
            const sockets = statusConnections.get(userId)
            sockets?.delete(socket)
            if (sockets?.size === 0) statusConnections.delete(userId)
        },
    }
}))

app.get('/ws/extension', upgradeWebSocket(c => {
    const userId = c.get('userId')
    const connectionId = randomUUID()
    return {
        onOpen: (_event, socket) => {
            const current = extensionConnections.get(userId)
            if (current) current.socket.close(1008, 'extension connection already exists')
            extensionConnections.set(userId, { connectionId, socket })
            updateUser(userId, user => ({ ...user, extension: { ...user.extension, socket, state: 'connecting' } }))
        },
        onMessage: event => {
            let message: StoreMessage['extension']['event']
            message = JSON.parse(event.data.toString())
            if (message.type === 'extension.hello') updateUser(userId, user => ({ ...user, kasmvnc: { id: process.env.KASM_ID ?? user.kasmvnc.id, address: process.env.KASM_ADDRESS ?? user.kasmvnc.address, state: 'ready' }, chrome: { profileId: process.env.CHROME_PROFILE_ID ?? user.chrome.profileId, tabId: user.chrome.tabId, ready: true }, extension: { ...user.extension, extensionId: message.extensionId, state: 'ready' }, webchat: { ...user.webchat, ready: false } }))
            if (message.type === 'extension.heartbeat') updateUser(userId, user => ({ ...user, extension: { ...user.extension, lastHeartbeatAt: message.at, state: 'ready' }, presence: { ...user.presence, state: 'online', lastSeenAt: message.at, onlineAt: user.presence.state === 'online' ? user.presence.onlineAt : message.at } }))
            if (message.type === 'webchat.status') updateUser(userId, user => ({ ...user, webchat: { loggedIn: message.loggedIn, ready: message.ready } }))
            if (message.type === 'extension.error') updateUser(userId, user => ({ ...user, webchat: { ...user.webchat, loggedIn: false, ready: false } }))
            if (message.type === 'webchat.response') {
                const request = store.getState().users[userId].activeRequests[message.turnId]
                if (!request) return
                updateUser(userId, user => ({ ...user, topics: { ...user.topics, [message.topicId]: { title: message.title, webchatConversationId: message.conversationId } } }))
                sendCodex(request.codexConnectionId, message.message as StoreMessage['codex']['server'])
                if (request.protocol === 'responses') {
                    const responseId = request.responseId ?? request.requestId
                    const delta = message.message && typeof message.message === 'object' && !Array.isArray(message.message) && typeof (message.message as { delta?: unknown }).delta === 'string' ? (message.message as { delta: string }).delta : ''
                    sendResponsesResult(request.codexConnectionId, responseId, delta)
                } else sendCodex(request.codexConnectionId, { type: 'response.completed', responseId: request.responseId ?? request.requestId })
                updateUser(userId, user => { const activeRequests = { ...user.activeRequests }; delete activeRequests[message.turnId]; return { ...user, activeRequests } })
            }
            if (message.type === 'webchat.failed') {
                const request = store.getState().users[userId].activeRequests[message.turnId]
                if (!request) return
                console.error(`webchat.failed code=${message.code} message=${message.message}`)
                updateUser(userId, user => ({ ...user, webchat: { ...user.webchat, ready: false } }))
                const responseId = request.responseId ?? request.requestId
                if (request.protocol === 'responses') sendResponsesText(request.codexConnectionId, responseId, message.message)
                else {
                    sendCodex(request.codexConnectionId, { type: 'response.output_text.delta', responseId, delta: message.message })
                    sendCodex(request.codexConnectionId, { type: 'response.completed', responseId })
                }
                updateUser(userId, user => { const activeRequests = { ...user.activeRequests }; delete activeRequests[message.turnId]; return { ...user, activeRequests } })
            }
        },
        onClose: () => {
            if (extensionConnections.get(userId)?.connectionId !== connectionId) return
            extensionConnections.delete(userId)
            updateUser(userId, user => ({ ...user, extension: { extensionId: null, socket: null, state: 'stopped', lastHeartbeatAt: null }, webchat: { ...user.webchat, ready: false } }))
        },
        onError: () => {
            if (extensionConnections.get(userId)?.connectionId !== connectionId) return
            extensionConnections.delete(userId)
            updateUser(userId, user => ({ ...user, extension: { extensionId: null, socket: null, state: 'stopped', lastHeartbeatAt: null }, webchat: { ...user.webchat, ready: false } }))
        },
    }
}))

const codexWebSocket = upgradeWebSocket(c => {
    const userId = c.get('userId')
    const connectionId = randomUUID()
    return {
        onOpen: (_event, socket) => {
            codexConnections.set(connectionId, { userId, socket })
            updateUser(userId, user => ({ ...user, codex: true, presence: { ...user.presence, state: 'online', onlineAt: user.presence.state === 'online' ? user.presence.onlineAt : Date.now(), lastSeenAt: Date.now() } }))
        },
        onMessage: event => {
            const raw = JSON.parse(event.data.toString()) as Record<string, JsonValue>
            const user = store.getState().users[userId]
            if (raw.type !== 'response.create' && raw.type !== 'response.cancel') return
            const standardProtocol = !raw.request
            const request = raw.request && typeof raw.request === 'object' && !Array.isArray(raw.request) ? raw.request as Record<string, JsonValue> : raw
            const requestId = typeof request.requestId === 'string' ? request.requestId : typeof raw.request_id === 'string' ? raw.request_id : randomUUID()
            const turnId = typeof request.turnId === 'string' ? request.turnId : typeof raw.turn_id === 'string' ? raw.turn_id : requestId
            if (raw.type === 'response.cancel') {
                const active = user.activeRequests[turnId]
                if (!active) return
                extensionConnections.get(userId)?.socket.send(JSON.stringify({ type: 'webchat.cancel', topicId: active.topicId, turnId, requestId: active.requestId }))
                sendCodex(connectionId, standardProtocol ? { type: 'response.incomplete', response: { id: active.responseId ?? active.requestId, object: 'response', status: 'incomplete', model: 'chatgpt-web', incomplete_details: { reason: 'cancelled' }, output: [] } } as never : { type: 'response.cancelled', responseId: active.responseId })
                updateUser(userId, current => { const activeRequests = { ...current.activeRequests }; delete activeRequests[turnId]; return { ...current, activeRequests } })
                return
            }
            const input = typeof request.input === 'string' ? request.input : Array.isArray(request.input) ? request.input.map(item => {
                if (typeof item === 'string') return item
                if (!item || typeof item !== 'object' || Array.isArray(item)) return ''
                const record = item as Record<string, JsonValue>
                const content = record.content
                if (typeof content === 'string') return content
                if (!Array.isArray(content)) return typeof record.text === 'string' ? record.text : ''
                return content.map(part => typeof part === 'string' ? part : part && typeof part === 'object' && !Array.isArray(part) && typeof (part as Record<string, JsonValue>).text === 'string' ? (part as Record<string, JsonValue>).text as string : '').join('')
            }).filter(Boolean).join('\n') : ''
            if (input === '/topics') {
                const topics = Object.entries(user.topics)
                updateUser(userId, current => ({ ...current, topicSelections: { ...current.topicSelections, [connectionId]: { topicIds: topics.map(([topicId]) => topicId) } } }))
                if (standardProtocol) sendResponsesText(connectionId, requestId, ['0 新建话题', ...topics.map(([, topic], index) => `${index + 1} ${topic.title}`)].join('\n'))
                else sendCodexText(connectionId, requestId, ['0 新建话题', ...topics.map(([, topic], index) => `${index + 1} ${topic.title}`)].join('\n'))
                return
            }
            if (typeof input === 'string' && /^\d+$/.test(input) && user.topicSelections[connectionId]) {
                const selected = Number(input)
                if (selected === 0) updateUser(userId, current => ({ ...current, codexTopics: { ...current.codexTopics, [connectionId]: null }, topicSelections: Object.fromEntries(Object.entries(current.topicSelections).filter(([id]) => id !== connectionId)) }))
                else {
                    const topicId = user.topicSelections[connectionId].topicIds[selected - 1]
                    if (!topicId) { if (standardProtocol) sendResponsesText(connectionId, requestId, `序号 ${selected} 不存在，请重新选择\n0 新建话题\n${Object.entries(user.topics).map(([, topic], index) => `${index + 1} ${topic.title}`).join('\n')}`); else sendCodexText(connectionId, requestId, `序号 ${selected} 不存在，请重新选择\n0 新建话题\n${Object.entries(user.topics).map(([, topic], index) => `${index + 1} ${topic.title}`).join('\n')}`); return }
                    updateUser(userId, current => ({ ...current, codexTopics: { ...current.codexTopics, [connectionId]: topicId }, topicSelections: Object.fromEntries(Object.entries(current.topicSelections).filter(([id]) => id !== connectionId)) }))
                }
                if (standardProtocol) sendResponsesText(connectionId, requestId, selected === 0 ? '已选择新建话题' : '已切换话题')
                else sendCodexText(connectionId, requestId, selected === 0 ? '已选择新建话题' : '已切换话题')
                return
            }
            const topicId = typeof request.topicId === 'string' ? request.topicId : user.codexTopics[connectionId]
            if (!topicId && user.codexTopics[connectionId] !== null) { if (standardProtocol) sendResponsesText(connectionId, requestId, '请先发送 /topics 选择话题'); else sendCodexText(connectionId, requestId, '请先发送 /topics 选择话题'); return }
            const targetTopicId = topicId ?? randomUUID()
            const targetTopic = user.topics[targetTopicId]
            const conversationId = targetTopic?.webchatConversationId ?? null
            const actualTurnId = turnId === requestId ? randomUUID() : turnId
            const responseId = randomUUID()
            if (!user.webchat.loggedIn) {
                if (standardProtocol) sendResponsesText(connectionId, responseId, '需要在 chatgpt.com 登录')
                else { sendCodex(connectionId, { type: 'response.created', requestId, responseId }); sendCodex(connectionId, { type: 'response.output_text.delta', responseId, delta: '需要在 chatgpt.com 登录' }); sendCodex(connectionId, { type: 'response.completed', responseId }) }
                return
            }
            if (!user.webchat.ready) {
                if (standardProtocol) sendResponsesText(connectionId, responseId, 'WebChat 正在等待页面协议验证，请先在 chatgpt.com 完成一次会话')
                else { sendCodex(connectionId, { type: 'response.created', requestId, responseId }); sendCodex(connectionId, { type: 'response.output_text.delta', responseId, delta: 'WebChat 正在等待页面协议验证，请先在 chatgpt.com 完成一次会话' }); sendCodex(connectionId, { type: 'response.completed', responseId }) }
                return
            }
            const model = typeof request.model === 'string' ? request.model : 'auto'
            const instructions = typeof request.instructions === 'string' ? request.instructions : null
            const tools = Array.isArray(request.tools) ? request.tools : []
            updateUser(userId, current => ({ ...current, codexTopics: { ...current.codexTopics, [connectionId]: targetTopicId }, activeRequests: { ...current.activeRequests, [actualTurnId]: { topicId: targetTopicId, requestId, codexConnectionId: connectionId, protocol: standardProtocol ? 'responses' : 'custom', responseId, state: 'requesting', createdAt: Date.now() } } }))
            const extension = extensionConnections.get(userId)
            if (!extension) { if (standardProtocol) sendResponsesText(connectionId, responseId, 'WebChat 连接已断开，请稍后重试'); else sendCodexText(connectionId, responseId, 'WebChat 连接已断开，请稍后重试'); return }
            if (standardProtocol) sendResponsesCreated(connectionId, responseId, model)
            else sendCodex(connectionId, { type: 'response.created', requestId, responseId })
            extension.socket.send(JSON.stringify({ type: 'webchat.request', topicId: targetTopicId, turnId: actualTurnId, request: { requestId, conversationId, tools, method: 'POST', url: 'https://chatgpt.com/backend-api/conversation', headers: {}, body: { input, instructions, tools, model } } }))
        },
        onClose: () => {
            codexConnections.delete(connectionId)
            updateUser(userId, user => { const codexTopics = { ...user.codexTopics }; delete codexTopics[connectionId]; const topicSelections = { ...user.topicSelections }; delete topicSelections[connectionId]; return { ...user, codex: Array.from(codexConnections.values()).some(connection => connection.userId === userId), codexTopics, topicSelections } })
        },
        onError: () => {
            codexConnections.delete(connectionId)
            updateUser(userId, user => { const codexTopics = { ...user.codexTopics }; delete codexTopics[connectionId]; const topicSelections = { ...user.topicSelections }; delete topicSelections[connectionId]; return { ...user, codex: Array.from(codexConnections.values()).some(connection => connection.userId === userId), codexTopics, topicSelections } })
        },
    }
})

app.get('/ws/codex', codexWebSocket)
app.get('/ws/codex/responses', codexWebSocket)
app.get('/ws/codex/models', c => c.json({ models: [] }))

const server = serve({ fetch: app.fetch, port })
injectWebSocket(server)
console.log(`responses-kasmvnc-chrome listening on ${port}`)

export { app, store }
export type { JsonPrimitive, JsonValue, Store, StoreMessage, UserId } from './store.ts'
