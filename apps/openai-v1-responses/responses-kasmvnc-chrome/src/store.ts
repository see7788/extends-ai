export type JsonPrimitive = string | number | boolean | null // JSON 基础值

export type JsonValue = JsonPrimitive | JsonValue[] | { // JSON 递归值
    [key: string]: JsonValue // JSON 对象字段
}

export type UserId = number // 用户 ID，当前开发阶段只预置用户 1

export type Store = { // 主项目唯一根对象
    lifecycle: 'stopped' | 'ready' // Hono 实时生命周期，不持久化
    users: Record<UserId, { // 所有用户运行态
        account: string // 预置用户账号，当前开发种子为 123，不从运行态恢复
        password: string // 预置用户密码，当前开发种子为 123，不从运行态恢复
        presence: { // 用户实时在线状态，不持久化
            state: 'offline' | 'online' // 当前在线状态
            onlineAt: number | null // 最近上线时间
            offlineAt: number | null // 最近下线时间
            lastSeenAt: number | null // 最近活动时间
        }
        kasmvnc: { // 用户实时 KasmVNC 实例，不持久化
            id: string | null // Kasm 实例 ID
            address: string | null // KasmVNC 地址
            state: 'starting' | 'ready' | 'stopping' | 'stopped' // Kasm 状态
        }
        chrome: { // Kasm 内 Chrome 实时状态，不持久化
            profileId: string | null // Chrome Profile ID
            tabId: number | null // WebChat 目标 Tab
            ready: boolean // Chrome 是否已经可以使用
        }
        extension: { // Chrome Extension 实时连接，不持久化
            extensionId: string | null // 扩展 ID
            socket: { // 进程内 Extension WebSocket 连接句柄，不参与持久化
                send(data: string): void // 发送文本消息
                close(code?: number, reason?: string): void // 关闭连接
            } | null
            state: 'connecting' | 'ready' | 'stopped' // Extension 状态
            lastHeartbeatAt: number | null // 最近心跳时间
        }
        webchat: { // ChatGPT Web 实时登录和就绪状态，不持久化
            loggedIn: boolean // 页面当前是否已登录
            ready: boolean // 页面、Debugger 和 Network 是否已就绪
        }
        codex: boolean // 用户当前是否有 Codex WebSocket 在使用，不持久化
        codexTopics: Record<string, string | null> // 当前 Codex 连接的临时绑定，不持久化
        topics: Record<string, { // 唯一需要持久化的业务映射
            title: string // 展示给用户选择的话题标题
            webchatConversationId: string // 已建立的 ChatGPT Web 会话 ID
        }>
        topicSelections: Record<string, { // 按 Codex 窗口保存待选择话题，不持久化
            topicIds: string[] // /topics 展示时的编号顺序快照
        }>
        activeRequests: Record<string, { // 当前正在转发的请求，不持久化
            topicId: string // 目标话题
            requestId: string // Codex 请求 ID
            codexConnectionId: string // 发起请求的 Codex 窗口连接
            protocol: 'custom' | 'responses' // Codex 使用的 WS 消息协议
            responseId: string | null // 已知的上游 Response ID
            state: 'requesting' | 'streaming' // 当前请求阶段，结束后从 Store 删除
            createdAt: number // 当前请求创建时间
        }>
    }>
}

export type StoreMessage = { // 全部跨边界消息类型
    codex: { // Codex 与 Hono 的 Responses WebSocket
        client:
        | {
            type: 'response.create' // 创建 Response Turn
            request: { // 创建请求
                requestId: string // 请求 ID
                topicId: string | null // 已有话题 ID，新窗口或新建话题请求为空
                model: string // 请求模型
                input: JsonValue // 输入内容，也可携带 function_call_output
                instructions: string | null // 可选指令
                tools: JsonValue[] // 工具定义
                stream: true // 只支持流式响应
            }
        }
        | {
            type: 'response.cancel' // 取消 Turn
            request: { // 取消请求
                requestId: string // 请求 ID
                topicId: string // 目标话题
                turnId: string // 目标 Turn
            }
        }
        server:
        // 第一版输出范围只确认普通 message 与自定义 function_call，具体字段待真实链路验证。
        // reasoning、内置工具调用、引用、多模态等格式，待真实 Responses 事件验证后再补充类型。
        | {
            type: 'response.created' // Response 已创建
            requestId: string // 对应请求 ID
            responseId: string // Response ID
        }
        | {
            type: 'response.output_text.delta' // 输出增量
            responseId: string // Response ID
            delta: string // 新增文本
        }
        | {
            type: 'response.completed' // Response 完成
            responseId: string // Response ID
        }
        | {
            type: 'response.failed' // Response 失败
            responseId: string | null // Response ID
            code: string // 失败代码
            message: string // 失败说明
        }
        | {
            type: 'response.cancelled' // Response 取消
            responseId: string | null // Response ID
        }
        | {
            type: 'error' // 连接级错误
            code: string // 错误代码
            message: string // 错误说明
        }
    }
    extension: { // Hono 与 Chrome Extension 的 WebSocket，事件已由 Extension 校验
        command:
        | {
            type: 'webchat.request' // 请求扩展调用 WebChat
            topicId: string // 目标话题
            turnId: string // 目标 Turn
            request: { // WebChat 请求
                requestId: string // 请求 ID
                conversationId: string | null // WebChat 会话 ID
                tools: JsonValue[] // Codex 原样传递给扩展的工具定义
                method: 'POST' // 请求方法
                url: string // 请求地址
                headers: Record<string, string> // 请求头
                body: { // 请求体
                    [key: string]: JsonValue // 请求字段
                }
            }
        }
        | {
            type: 'webchat.cancel' // 取消 WebChat 请求
            topicId: string // 目标话题
            turnId: string // 目标 Turn
            requestId: string // 请求 ID
        }
        | {
            type: 'runtime.status' // 请求扩展运行态
        }
        event:
        | {
            type: 'extension.hello' // 扩展注册
            extensionId: string // 扩展 ID
        }
        | {
            type: 'extension.heartbeat' // 扩展心跳
            extensionId: string // 扩展 ID
            at: number // 心跳时间
        }
        | {
            type: 'webchat.status' // 扩展上报页面登录状态
            loggedIn: boolean // ChatGPT 页面当前是否已登录
            ready: boolean // 页面网络监听是否已就绪
        }
        | {
            type: 'webchat.response' // 扩展完成解析和校验后的 Codex 消息
            topicId: string // 目标话题
            turnId: string // 目标 Turn
            requestId: string // 请求 ID
            conversationId: string // 扩展从 ChatGPT 会话信息提取的会话 ID
            title: string // 扩展从 ChatGPT 会话信息提取的话题标题
            // function_call 必须使用 id、call_id、type、name、arguments 标准字段。
            // arguments 是 JSON 字符串，Hono 不解析也不增加自定义字段。
            message: JsonValue // 扩展生成的标准 message 或 function_call，Hono 只转发
        }
        | {
            type: 'webchat.failed' // 扩展解析或校验失败
            topicId: string // 目标话题
            turnId: string // 目标 Turn
            requestId: string // 请求 ID
            code: string // 失败代码
            message: string // 失败说明
        }
        | {
            type: 'extension.error' // 扩展错误
            code: string // 错误代码
            message: string // 错误说明
        }
    }
    auth: { // HTTP 登录协议
        request:
        | { // 登录请求
            type: 'login' // 登录操作
            account: string // 账号
            password: string // 密码
        }
        | {
            type: 'logout' // 退出登录
        }
        response:
        | {
            type: 'login.success' // 登录成功
            userId: UserId // 登录用户
            accessToken: string // JWT
            refreshJwt: string // Codex auth.command 使用的长期 JWT
            expiresAt: number // JWT 过期时间
        }
        | {
            type: 'login.failed' // 登录失败
            code: string // 失败代码
            message: string // 失败说明
        }
        | {
            type: 'logout.success' // 退出登录成功
        }
    }
    status: { // Web 页面状态订阅
        server: {
            type: 'status.snapshot' // Store 状态快照
            health: JsonValue // 当前用户的运行状态
        }
    }
}
