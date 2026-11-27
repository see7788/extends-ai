openai-v1-responses/
  responses-kasmvnc-chrome/ // 主项目，TypeScript Node + Hono，云端运行，开发端口 10010
    src/
      store.ts // 主项目唯一根对象的类型契约，全部状态和协议类型集中在这里
        export type Store // 运行态根对象
          lifecycle
          users
            [1]
              当前开发阶段预置的用户，Store 类型支持更多 userId
              account
                123
              password
                123
              presence
              kasmvnc
              chrome
                ready
              extension
              webchat
                loggedIn
                ready
              codex
                boolean
              codexTopics
                [codexConnectionId]
                  topicId
                    当前 Codex 连接的临时话题绑定
              topics
                [topicId]
                title
                  展示给用户选择的话题标题
                  webchatConversationId
                    已建立后才写入
                  只保存 WebChat 会话映射
                  不保存页面状态和消息历史
              topicSelections
                [codexConnectionId]
                  topicIds
                    /topics 展示时的编号顺序快照
                  只保存当前 Codex 窗口的待选择状态
              activeRequests
                [turnId]
        export type StoreMessage // 跨边界协议类型
          codex.client
          codex.server
            第一版输出范围只确认普通 message 与标准 function_call，具体 WebSocket 外层事件待真实链路验证
            function_call 使用 id、call_id、type、name、arguments 标准字段
            arguments 为 JSON 字符串，不增加自定义字段
            reasoning、内置工具调用、引用、多模态等格式，待真实 Responses 事件验证后再补充
          extension.command
          extension.event
          auth.request
          auth.response
        文件边界
          只定义 Store 和 StoreMessage 类型
          JWT secret 属于 Hono 启动配置
          不定义状态维护方法
          不定义 Hono 路由
          不定义 Chrome API 调用
        Store 状态不变量
          users 只包含已经预置或后续正式创建的用户
          kasmvnc.state 决定运行组是否允许进入下一步
          chrome.ready 只有在 Kasm 可用且 Chrome 目标 Tab 可访问时为 true
          extension.state 为 ready 时 socket 和 extensionId 必须存在
          webchat.ready 为 true 时 loggedIn、chrome.ready 和 Extension ready 必须同时成立
          presence.state 由 Codex 或 Extension 连接是否存在推导
          codexTopics 只保存仍然存在的 Codex 连接绑定
          topicSelections 只在当前连接等待序号选择时存在
          activeRequests 只保存正在转发的请求，收尾后立即删除
          topics 只有拿到有效 webchatConversationId 和 title 后才能写入
          连接、选择和请求状态不参与持久化
        施工验收约束
          Kasm 启动命令、端口和 display 分配必须在进入用户流程前验证通过
          Chrome 路径、Extension 路径、manifest 和权限必须在进入用户流程前验证通过
          Hono WebSocket 反向代理和 Codex Provider 配置必须在进入用户流程前验证通过
          这些配置或实现错误阻止部署，不作为用户 19 步中的运行错误
        持久化规则
          使用 Zustand persist
          通过 partialize(state) 只保留 users[*].topics
          users[*].topics 持久化 Codex topicId 与 ChatGPT webchatConversationId、title 的映射
          account 和 password 来自预置初始化配置，不从持久化状态恢复
          lifecycle、presence、kasmvnc、chrome、extension、webchat、codex 都是实时状态
          codexTopics、topicSelections、activeRequests 都是连接期间的临时状态
          服务重启后所有实时状态从初始值重新建立
        错误收尾总则
          输入或协议错误
            登录失败只返回 login.failed，不签发 JWT，不修改 Store
            用户 JWT 缺失、伪造或过期时清除会话并要求重新登录
            Extension 或 Codex JWT 无效时只自动重新登录一次并重连对应 WebSocket
            自动登录失败时返回错误并停止，不进入循环重试
            其他请求错误只向当前 Codex 连接返回 error，不写入半成品状态
            连接保持可用，等待下一条合法请求
          启动和运行环境错误
            对应运行态保持 stopped 或未就绪
            当前操作失败，不创建半成品映射
          WebChat 上游错误
            当前请求返回 response.failed
            删除当前 activeRequest
            会话失效时同时删除持久化 topics 映射
          WebSocket 断开错误
            清除连接绑定、待选列表和进行中的请求
            重新计算用户在线状态
            连接重建由对应客户端负责，Hono 不主动循环重连
            Hono WebSocket onClose 和 onError 先判断 socket 是否仍属于当前连接，再执行收尾
        错误审计结果
          原始错误项 92 条
          已移入施工验收约束 35 条
          用户流程保留运行时错误 57 条
          每条运行时错误都有 recovery 或全局错误收尾
          恢复路径耗尽后才向用户返回最终错误
        最终错误出口
          login.failed
            账号密码错误
            提示用户重新输入
          协议保留类型
            error 只作为 Codex Responses 连接级协议兜底
            response.failed 只作为 Responses Turn 级协议兜底
            两者都不是正常用户体验出口
        正常提示出口
          ChatGPT 未登录时提示需要在 chatgpt.com 登录
          ChatGPT Web 网络不可用时提示稍后重试
          ChatGPT Web 响应格式异常时提示稍后重试
          WebChat 连接断开时提示稍后重试
          话题序号不存在时说明具体序号并重新返回列表
        闭环边界
          19 个用户步骤没有未决定的业务收尾
          Hono 进程不可用时由 Codex 客户端显示连接中、重连或断开状态
          已验收协议仍出现内部字段或状态违反时只按协议保留类型处理
          上述两类属于系统和协议内部处理，不属于正常用户流程
          ChatGPT 未登录
            返回普通 Responses 文本“需要在 chatgpt.com 登录”
            正常完成当前 Turn 并删除 activeRequest
          response.cancelled 不属于错误，表示 Codex 主动取消当前 Turn
          JWT 签发、Codex 连接、运行组、Extension、转发和 Provider 配置问题属于交付验收，不进入用户协议
      index.ts // 导出 Store、StoreMessage、UserId、JsonValue
  responses-chrome-extension/ // 辅项目，运行在 Kasm Chrome 中，不占用服务端口
    src/store.ts // 扩展根对象类型，协议类型引用主项目 StoreMessage
  responses-kasmvnc-chrome_web/ // React + Ant Design 说明页，开发端口 10011
    src/App.tsx // 固定账号登录和十九步骤展示
  user-flow/ // 用户和系统之间的十九个业务步骤
    01 userSessionCreate // 用户使用固定账号登录并建立 JWT 会话
      fixed-user
        当前开发阶段预置 userId 为 1
        当前开发阶段预置 account 为 123
        当前开发阶段预置 password 为 123
        第一版不做注册，类型和 Store 保留多用户结构
        登录只查询 Store.users 中已有用户
      login
        zValidator 校验账号和密码
        sign 生成 JWT
        setCookie 写入 HttpOnly Cookie
      middleware
        getCookie 读取 JWT
        Authorization Bearer 兼容 Codex 和 Extension
        verify 校验 JWT
        注入 userId 1
      success
        sign 生成 JWT
        setCookie 写入 HttpOnly Cookie
        返回 login.success、userId 1、accessToken 和 expiresAt
        JWT 不写入 Store
        登录成功后进入第 02 步 userRuntimeEnsure
      error
        账号或密码缺失
        账号或密码错误
        用户 JWT 缺失、格式非法或已过期，要求重新登录
        失败只返回 login.failed，不创建认证会话
      startup
        JWT secret 缺失或无效时 Hono 不进入 ready 生命周期
      acceptance
        JWT 签发配置必须在部署前验证通过

    02 userRuntimeEnsure // 按 userId 复用或创建 Kasm、Chrome、Extension 运行组
      rule
        lifecycle 按 stopped、starting、ready、stopping 状态推进
        ready 直接复用现有运行组
        starting 时等待当前创建结果，不重新分配资源
        创建失败或超时清理半成品字段并回到 stopped
        stopping 等待当前停止操作结束后再开始下一次创建
        端口和 display 由服务内部分配并保证唯一

    03 userOpenKasm // 用户打开 KasmVNC 和 Chrome
      rule
        只有 kasmvnc.state 为 ready 时才允许打开 KasmVNC 地址
        Chrome 由第 04 步启动配置自动启动
        chrome.ready 只有在 Chrome 目标 Tab 可访问后才写为 true
        Chrome 不可访问或退出时写 chrome.ready 为 false
        chrome.ready 为 false 时同时保持 webchat.ready 为 false
        打开失败不创建 activeRequests 或新的 topics 映射
      error
        Kasm 地址不可访问
        Kasm 认证失败
        页面加载超时
        Chrome 没有启动或立即退出
      recovery
        打开失败保持 chrome.ready=false 和 webchat.ready=false
        用户重新打开 Kasm 时再次执行就绪检查

    04 extensionBootstrap // 创建 Kasm 时由 Chrome 启动配置默认加载 Extension
      rule
        Extension 路径写入 Chrome 启动配置
        manifest 和 debugger、Network 权限随扩展固定提供
        本步骤不写入 Store
        Extension 是否真正运行由第 05、06 步的连接和 hello 确认
        启动配置和 manifest 在运行前校验
        校验失败时不启动 Extension，chrome.ready 保持 false
      acceptance
        Chrome 启动配置没有带 Extension 路径
        manifest 或权限配置无效
        Chrome 启动参数没有生效
        上述配置错误在部署前阻止发布，不进入用户操作流程

    05 extensionConnect // Extension 使用 JWT 连接 Hono WebSocket
      rule
        一个用户的一个 Kasm 只运行一个 Extension
        一个 Extension 只建立一条 Extension WebSocket
        已有 Extension WebSocket 时拒绝新的重复连接
        JWT 无效时只重新登录一次，失败后保持 Extension 断开
        Extension 断开后的重新连接由 Extension 客户端自身发起
        Extension WebSocket onClose 或 onError 时由 Hono 清除 socket 和 Extension 临时状态
      error
        WebSocket 升级失败
        JWT 无效
        userId 不存在或无权限
      acceptance
        WebSocket 反向代理必须在部署前验证通过
      recovery
        升级失败保持 extension.state=connecting 或 stopped
        JWT 无效按一次登录恢复规则处理
      recovery
        JWT 无效时只重新调用一次第 01 步登录，再重连 Extension WebSocket
        登录失败时返回错误并保持 Extension 断开

    06 extensionRegister // Extension hello 写回主项目 Store
      error
        hello 缺失或格式非法
        extensionId 缺失或不匹配
        用户运行组不存在
        Kasm 尚未就绪
        注册状态更新失败
      rule
        hello 校验失败时不写入 extension.ready
        hello 校验成功后写 extension.state=ready 和 extensionId
      recovery
        hello 校验失败关闭当前连接，等待 Extension 重新连接

    07 runtimeHeartbeat // Extension 持续发送心跳
      rule
        Extension WebSocket 已连接或任意 Codex WebSocket 已连接就算用户 online
        两类连接都断开后用户才算 offline
        onlineAt 和 offlineAt 只在 presence 发生切换时更新
        lastSeenAt 由 Extension 心跳或 Codex 消息更新
        非法时间戳不更新 lastHeartbeatAt 或 lastSeenAt
        心跳超时关闭 Extension 连接并回收相关临时状态
        用户在线状态按剩余 Codex 或 Extension 连接重新计算
      error
        连接不存在或已关闭
        时间戳非法或倒退
        心跳超时
        用户状态没有切换为 offline
        活跃 Turn 未按策略处理
      recovery
        心跳异常关闭 Extension 连接并清理临时状态
        Codex 连接仍存在时保持用户 online

    08 userLoginWebChat // 用户在 Kasm Chrome 中登录 chatgpt.com
      rule
        只有页面确认登录成功后才写 webchat.loggedIn=true
        登录失败、Cookie 缺失或回到登录页时写 webchat.loggedIn=false 和 webchat.ready=false
        WebChat 未登录时不创建 activeRequests
      error
        目标页面错误
        登录失败
        Cookie 没有写入
        页面重新跳转到登录页
        WebChat 会话失效
      recovery
        登录失败保持 loggedIn=false 和 ready=false
        返回普通 Responses 文本“需要在 chatgpt.com 登录”并完成当前 Turn
        用户在 Kasm Chrome 完成登录后重新进入第 09 步

    09 webChatReady // Extension 确认页面、Debugger 和 Network 已就绪
      rule
        只有 Tab、Debugger、Runtime 和 Network 全部成功后才写 webchat.ready=true
        任一就绪条件失败时保持 webchat.ready=false
        webchat.ready=false 时不向 Extension 发送 webchat.request
      error
        Tab 不存在或已关闭
        Debugger attach 失败
        Runtime execution context 获取失败
        Network 启用失败
        请求路径或流格式无法识别
        就绪检查超时
      recovery
        任一就绪检查失败保持 webchat.ready=false
        Extension 重新获取 Tab 后再次执行就绪检查

    10 codexConfigCreate // 生成指向 Hono 10010 的 Codex Provider 配置
      rule
        配置内容由服务端地址、固定 WebSocket 路径和登录命令一次生成
        写入前校验地址、端口、路径和 auth.command
        校验失败时不写入半成品配置
      acceptance
        配置写入失败
        Hono 地址或端口错误
        WebSocket 路径错误
        auth.command 配置错误
        生成后无法读取
        上述配置问题阻止 Provider 配置发布，不进入用户操作流程

    11 codexAuthLogin // Codex 使用固定账号密码调用 Hono 登录
      request
        POST /auth/login
        account 为 123
        password 为 123
      result
        accessToken
        userId 为 1
        expiresAt
      rule
        登录成功后由 Codex 调用方保存 accessToken
        Hono Store 不保存 accessToken
        登录失败按 login.failed 结束当前认证操作
      error
        Hono Auth 接口不可访问
        Auth 返回状态错误
        响应缺少 accessToken 或 expiresAt
      recovery
        登录未完成时不建立 Codex WebSocket
        Codex Provider 下次认证调用重新发起登录
      acceptance
        JWT 签发能力和 login.success 响应格式必须在交付前验证通过

    12 codexConnect // Codex 使用 accessToken 连接 Hono Responses WebSocket
      rule
        每个 Codex 窗口各自建立一条 WebSocket
        任意一个 Codex WebSocket 存在时 users[1].codex 为 true
        所有 Codex WebSocket 关闭后 users[1].codex 为 false
        Codex 客户端负责自己的连接提示和重连流程
        Hono 只记录实际存在的 Codex WebSocket
      error
        accessToken 无效或已过期
        WebSocket 升级失败
        连接超时
      acceptance
        WebSocket 地址和路径在 Provider 配置验收时验证通过
        Codex 连接前运行组、Chrome、Extension 和 WebChat 必须已经 ready
      recovery
        连接失败不写 codexTopics 或 activeRequests
        Codex 客户端按自身连接生命周期重新连接
      rule
        连接成功才写 users[userId].codex=true
        连接失败不创建 codexTopics、topicSelections 或 activeRequests
        Codex WebSocket onClose 或 onError 时由 Hono 清除当前窗口临时状态
      recovery
        accessToken 无效或已过期时只重新调用一次第 11 步登录，再重连 Codex WebSocket
        登录失败时返回错误并保持 Codex 断开

    13 codexRegister // Codex 连接绑定到 userId
      rule
        JWT 在 WebSocket 升级时绑定 userId
        WebSocket 运行上下文保存具体窗口连接
        Store 只在连接打开时写 users[1].codex 为 true
        已有 Codex 话题的第一条 response.create 携带原 topicId 并恢复持久化映射
        新 Codex 窗口的第一条 response.create 不带 topicId，只允许处理 /topics
        注册完成前不接受普通 response.create
        注册失败关闭当前 Codex WebSocket 并清除临时绑定
      error
        userId 无法解析
        用户运行组不存在
      acceptance
        Codex 注册前 Extension 必须已经注册并 ready
      recovery
        注册未完成时拒绝普通请求
        运行组和 Extension 就绪后重新执行注册

    14 topicCreateOrSelect // 当前用户创建或切换任意话题
      rule
        topicId 只在当前 userId 下有效
        Store 保存 topics[topicId].title 和 topics[topicId].webchatConversationId
        用户发送 /topics 时由 Hono 本地返回编号在前、标题在后的话题列表
        列表固定包含 0 新建话题
        服务重启后仍从持久化的 topics 返回同一组映射
        Hono 按当前 codexConnectionId 保存本次列表的 topicIds 顺序快照
        用户回复序号时由 Hono 将序号映射到 topicId
        用户回复 0 时写入当前 codexConnectionId 的 codexTopics 为 null
        当前 codexTopics 为 null 时下一条普通请求创建新的 WebChat 会话
        有效选择后写入当前 codexConnectionId 的 codexTopics
        有效序号选择后删除当前 Codex 窗口的 topicSelections
        Codex 窗口断开时删除当前 Codex 窗口的 topicSelections
        Codex 窗口断开时删除当前 Codex 窗口的 codexTopics
        /topics 和话题序号选择不发送给 Chrome Extension
        选中话题后后续 response.create 继续经过第 15 至第 18 步
        新话题首次成功响应后由 Hono 生成新的 topicId 并持久化映射
        检测到 ChatGPT 会话失效时删除 topics[topicId]
        ChatGPT 会话失效时清除当前 codexConnectionId 的 codexTopics
        ChatGPT 会话失效时向 Codex 提示重新发送 /topics
        不保存页面状态和消息历史
        已绑定窗口使用请求中的 topicId 或 codexTopics 指定目标话题
        话题数量不增加 Codex WebSocket 数量
        话题选择和映射更新成功后才允许进入普通 Turn
      error
        WebChat 会话映射更新失败
      recovery
        topicId 映射不存在时清除当前绑定并提示重新发送 /topics
        序号不存在时返回“序号 X 不存在，请重新选择”并重新返回话题列表
        序号不存在时保留当前 topicSelections
        没有待选择列表时提示先发送 /topics

    15 codexTurnCreate // Codex 在当前话题提交请求
      rule
        requestId 在当前 codexConnectionId 内唯一
        stream 必须为 true
        input 可以携带 Codex 已执行工具返回的 function_call_output
        activeRequest 保存发起请求的 codexConnectionId
        activeRequests 创建后立即写回 Store
        Hono 在校验通过后生成当前 Turn 的 turnId
        tools 定义保持 Codex 原始内容
        原始网络流只在 Extension 内部缓存和校验
        activeRequests 不累计 outputText
      acceptance
        请求结构、requestId、model、input、instructions 和 tools 在交付前验证
        Codex WebSocket 注册状态在交付前验证
      recovery
        校验失败不创建 activeRequest
        新窗口没有话题绑定时提示先发送 /topics
        连接状态异常时清理当前 Codex 临时状态

    16 runtimeBusyCheck // 检查同一话题是否已有进行中的 Turn
      rule
        Codex 窗口自己等待上一条消息完成
        Hono 不保存等待中的第二条消息
        activeRequests 只保存当前正在转发的请求
        没有可用 Extension、Chrome 或 WebChat 时不创建 activeRequest
      acceptance
        Codex 客户端必须遵守同一话题串行请求约束
        activeRequest 生命周期必须由第 15 至第 19 步闭合
        Codex 使用期间 Extension、Chrome 和 WebChat 保持 ready
      recovery
        忙状态不创建第二个 activeRequest

    17 webChatForward // 通过同一 userId 的 Extension 转发 WebChat 请求
      rule
        Hono 验证请求后先写入 activeRequests
        Hono 原样携带 Codex 的 tools 定义
        再发送 webchat.request 给 Extension
        Extension 请求发送成功后 activeRequest 保持 requesting
      acceptance
        Extension socket 必须在第 05、06、07、09 步完成后存在
        webchat.request 发送和 activeRequest 状态转换必须在交付前验证
        WebChat 请求地址和 body 由已验证的构造器生成
        Extension 发送失败属于交付验收失败，不进入用户流程
      recovery
        请求状态异常时按第 19 步清理当前 Turn

    18 webChatResponseForward // Extension 校验结果转发给 Codex
      rule
        Extension 独占 ChatGPT 网络流的解析、缓冲和 Zod 校验
        Extension 在 Chrome 内完成普通 message 与 function_call 的格式转换
        function_call 严格使用 Responses 标准字段，不增加自定义字段
        Extension 使用 webchat.request 中原样传入的 tools 定义构造页面 AI 提示词
        Extension 从 ChatGPT 会话信息提取 conversationId 和 title
        首次响应携带 conversationId、title，Hono 验证后写入 Store.topics
        校验成功后向 Hono 发送标准 Responses message 或 function_call
        Hono 只校验 topicId、turnId、requestId 并原样转发消息
        function_call 的执行权交给 Codex App 或官方扩展
        Chrome Extension 不执行 function_call
        Codex 只有在已注册对应工具时才能继续处理 function_call
        原始 Network 或 SSE 数据不跨 WebSocket 发送给 Hono
        校验失败时先由 Extension 在 Chrome 内恢复和重新生成
        恢复失败时返回普通提示“ChatGPT Web 响应格式异常，请稍后重试”并完成当前 Turn
        当前 activeRequest 结束并删除
        连接所属 userId 已由 WebSocket 鉴权确定
        事件校验 topicId、turnId、requestId
        每个 webchat.response 或 webchat.failed 写回对应 activeRequest
        webchat.response 完成转发后进入第 19 步收尾
        webchat.failed 直接进入第 19 步失败收尾
        事件类型来自 StoreMessage['extension']['event']
        第一版只处理已确认的普通 message 与标准 function_call
        其他 Responses 输出类型在真实事件格式验证后补充
      error
        标识不匹配
        Network 或 SSE 数据非法
        HTTP 状态失败
        响应内容类型不支持
        流解析失败
        Zod 格式校验失败
        conversationId 或 title 缺失
        ChatGPT 会话不存在或已失效
        function_call.arguments 不是合法 JSON 字符串
        activeRequest 已完成后仍收到数据
        Extension 断开或响应超时
      recovery
        校验失败恢复成功后继续发送标准 Responses 消息
        校验失败恢复耗尽后发送普通提示并进入第 19 步正常收尾
        Extension 断开清理 activeRequest，返回普通提示“WebChat 连接已断开，请稍后重试”并完成当前 Turn
        HTTP 或 Network 暂时失败时由 Extension 重试当前 WebChat 请求
        HTTP 或 Network 恢复失败时返回普通文本“ChatGPT Web 当前不可用，请稍后重试”并完成当前 Turn
        ChatGPT 未登录时写 webchat.loggedIn=false、webchat.ready=false，并返回登录提示文本
        SSE 解析、Zod 校验或 function_call.arguments 失败时由 Extension 在 Chrome 内重新生成和校验
        conversationId 或 title 缺失时由 Extension 重新提取后再写入 topics

    19 codexResponseComplete // 收尾 Turn 并发送最终消息到发起它的 Codex 窗口
      rule
        activeRequest 收到完成、失败或取消后立即删除
        ChatGPT 会话失效时先删除持久化 topic 映射，再向 Codex 返回错误
        function_call 输出完成后当前 activeRequest 正常收尾
        Codex 执行工具后以同一 topicId 的新 response.create 携带 function_call_output
        新请求重新经过第 15 至第 18 步
        Codex 取消先由 Hono 发送 webchat.cancel 给 Extension
        Extension 停止 Chrome 里的 WebChat 请求
        Hono 再向 Codex 发送 response.cancelled
        Extension 无法继续当前请求时发送普通提示并正常完成 Turn
        先发送最终消息，再删除 activeRequest
        删除前先判断 activeRequest、topicSelections 和 codexTopics 是否存在
        用户 offline 时只保留用户下线时间
      error
        Turn 不存在或不在进行中
        成功完成时 responseId 缺失
        activeRequest 已删除后仍收到完成、失败或取消事件
        Codex socket 已关闭或发送失败
        Turn 收尾状态更新失败
      recovery
        收尾前先判断 activeRequest 是否仍然存在
        Codex socket 关闭时清理 Store 临时状态
        Extension socket 关闭且 Codex socket 仍存在时返回普通提示“WebChat 连接已断开，请稍后重试”并完成当前 Turn
        Codex socket 已关闭时只清理状态，不尝试发送说明

