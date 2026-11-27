import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Divider,
  Input,
  Layout,
  Space,
  Steps,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';

const { Content, Header } = Layout;
const { Paragraph, Text, Title } = Typography;

export default function App() {
  const kasmMode = document.documentElement.dataset.responsesKasm === 'true';
  const [messageApi, contextHolder] = message.useMessage();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [userId, setUserId] = useState<number | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const verified = userId !== null;
  const [health, setHealth] = useState<any>(null);
  const honoUrl = 'https://10010.pm2.13520521413.store';
  const honoWebSocketUrl = 'wss://10010.pm2.13520521413.store';

  useEffect(() => {
    if (userId !== null) return;
    let cancelled = false;
    void fetch(`${honoUrl}/auth/session`, { credentials: 'include', cache: 'no-store' }).then(async response => {
      if (cancelled || !response.ok) return;
      const result = await response.json() as { userId?: number };
      if (!cancelled && typeof result.userId === 'number') setUserId(result.userId);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (userId === null) {
      setHealth(null);
      return;
    }
    const refresh = async () => {
      const response = await fetch(`${honoUrl}/health`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Hono 状态读取失败: ${response.status}`);
      setHealth(await response.json());
    };
    void refresh().catch(error => {
      setHealth(null);
      messageApi.error(error instanceof Error ? error.message : String(error));
    });
    let closing = false;
    const socket = new WebSocket(sessionId
      ? `${honoWebSocketUrl}/ws/status?access_token=${encodeURIComponent(sessionId)}`
      : `${honoWebSocketUrl}/ws/status`);
    socket.onmessage = event => {
      const message = JSON.parse(String(event.data)) as { type?: string; health?: unknown };
      if (message.type === 'status.snapshot' && message.health) setHealth(message.health);
    };
    socket.onerror = () => {
      if (closing) return;
      setHealth(null);
      messageApi.error('Hono 状态 WebSocket 已断开');
    };
    return () => {
      closing = true;
      socket.close();
    };
  }, [messageApi, sessionId, userId]);

  const steps = [
    {
      title: '创建用户会话',
      summary: '用户使用固定账号登录，Hono 中间件验证后注入 userId。',
      errors: ['账号缺失', '密码缺失', '账号不等于 123', '密码不等于 123', 'JWT 签发失败', 'JWT 已过期'],
    },
    {
      title: '确保用户运行组',
      summary: '按 userId 创建或复用一个 KasmVNC、Chrome 和 Extension 运行组。',
      errors: ['用户不存在', '没有可用 Kasm 实例', 'Kasm 端口或 display 冲突', 'Kasm 启动超时', '运行组重复创建'],
    },
    {
      title: '打开 KasmVNC',
      summary: '用户打开对应的 KasmVNC 页面和 Chrome。',
      errors: ['Kasm 地址不可访问', 'Kasm 认证失败', 'Kasm 页面加载超时', 'Chrome 进程没有启动'],
    },
    {
      title: '启用 Chrome Extension',
      summary: '用户确认扩展已经在 Kasm Chrome 中加载。',
      errors: ['扩展文件不存在', 'manifest 无效', '扩展 ID 不匹配', 'debugger 或 Network 权限缺失'],
    },
    {
      title: 'Extension 连接 Hono',
      summary: 'Extension 作为 WS 客户端连接主项目。',
      errors: ['WebSocket 升级失败', '用户身份无效', '已有 Extension 连接', '反向代理没有转发 WebSocket'],
    },
    {
      title: '注册 Extension',
      summary: 'Hono Store 保存 Extension 的 socket 和运行状态。',
      errors: ['hello 消息缺失', 'extensionId 缺失', '运行组不存在', '注册状态冲突'],
    },
    {
      title: '发送运行心跳',
      summary: 'Extension 持续发送心跳，Store 更新运行组存活时间。',
      errors: ['连接不存在', '时间戳非法', '心跳超时', '运行组被标记为离线'],
    },
    {
      title: '登录 ChatGPT Web',
      summary: '用户在 Kasm Chrome 中完成 chatgpt.com 登录。',
      errors: ['目标页面错误', '登录失败', 'Cookie 没有写入', '页面重新跳转到登录页'],
    },
    {
      title: '确认 WebChat 就绪',
      summary: 'Extension 确认页面、Debugger 和 Network 监听均可用。',
      errors: ['Tab 不存在', 'Debugger attach 失败', 'Network 启用失败', '请求路径或流格式无法识别'],
    },
    {
      title: '生成 Codex 配置',
      summary: '生成指向 Hono 10010 端口的 Provider 配置。',
      errors: ['配置写入失败', '端口配置错误', 'WebSocket 路径错误', 'auth.command 配置错误'],
    },
    {
      title: '刷新 Codex 访问令牌',
      summary: '只有 Codex 使用 refreshJwt 获取短期 accessToken，Chrome Extension 使用 Hono 登录得到的 accessToken。',
      errors: ['refreshJwt 缺失', 'refreshJwt 已过期', '用户不存在', '返回内容不是 accessToken'],
    },
    {
      title: 'Codex 连接 Hono',
      summary: 'Codex 作为 WS 客户端连接 Hono Responses 接口。',
      errors: ['地址或路径错误', 'accessToken 无效', 'WebSocket 升级失败', '连接超时'],
    },
    {
      title: '注册 Codex 连接',
      summary: 'Hono 从 accessToken 得到 userId，并保存 Codex socket。',
      errors: ['userId 无法解析', 'socket 已绑定其他用户', '运行组不存在', '首条消息格式非法'],
    },
    {
      title: '创建或切换话题',
      summary: '当前用户创建话题或选择已有话题。',
      errors: ['话题入口尚未定义', 'topicId 非法', '话题不存在', '话题已经关闭'],
    },
    {
      title: '创建 Codex Turn',
      summary: 'Codex 在当前话题提交一个请求。',
      errors: ['请求格式非法', 'requestId 重复', 'model 或 input 非法', '话题状态不允许创建 Turn'],
    },
    {
      title: '检查运行忙状态',
      summary: 'Store 检查同一话题是否已有进行中的 Turn。',
      errors: ['当前话题已有进行中的 Turn', 'Extension 未连接', 'Chrome 未就绪', 'conversationId 缺失'],
    },
    {
      title: '转发 WebChat 请求',
      summary: 'Store 通过同一 userId 的 Extension socket 转发请求。',
      errors: ['请求构造失败', 'Extension socket 已关闭', '发送失败', '没有收到 request.started'],
    },
    {
      title: '转发 WebChat 流',
      summary: 'Extension 观察 Network 流，Store 将事件转给 Codex。',
      errors: ['userId、topicId 或 turnId 不匹配', '响应状态失败', '流解析失败', 'Extension 中途断开', '响应超时'],
    },
    {
      title: '完成 Codex 响应',
      summary: 'Store 收尾 Turn，并向 Codex 发送完成、失败或取消事件。',
      errors: ['Turn 不存在', '完成事件重复', 'Codex socket 已关闭', 'Turn 状态清理失败'],
    },
  ];

  const storeUser = health?.users?.['1'];
  const workflow = storeUser?.workflow;
  const observedProgress = workflow?.completed ?? -1;
  const observedCurrent = workflow?.current ?? 0;
  const progressDescription = workflow?.description ?? '登录后读取服务端状态';

  const login = async () => {
    try {
      const response = await fetch(honoUrl + '/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ type: 'login', account, password }),
      });
      const result = await response.json();
      if (!response.ok || result.type !== 'login.success') {
        setUserId(null);
        setSessionId(null);
        messageApi.error(result.message ?? '登录失败');
        return;
      }
      setUserId(result.userId);
      setSessionId(result.accessToken);
      messageApi.success(`登录成功，当前 userId 为 ${result.userId}`);
    } catch {
      setUserId(null);
      setSessionId(null);
      setHealth(null);
      messageApi.error('Hono 当前不可用');
    }
  };


  const reset = async () => {
    const response = await fetch(honoUrl + '/auth/logout', { method: 'POST', credentials: 'include' });
    if (!response.ok) throw new Error(`退出登录失败: ${response.status}`);
    setSessionId(null);
    setUserId(null);
    setHealth(null);
    setAccount('');
    setPassword('');
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fb', overflow: 'auto' }}>
      {contextHolder}
      <Header style={{ display: 'flex', alignItems: 'center', background: '#101828', padding: kasmMode ? '0 12px' : undefined }}>
        <Title level={3} style={{ color: '#fff', margin: 0 }}>
          Responses KasmVNC Chrome
        </Title>
      </Header>
      <Content style={{ maxWidth: 1080, width: '100%', margin: '0 auto', padding: 24 }}>
        <Card style={{ borderRadius: kasmMode ? 0 : undefined }}>
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Title level={2} style={{ marginTop: 0 }}>
                Codex WebChat 转发流程
              </Title>
              <Paragraph type="secondary" style={{ marginBottom: 0 }}>
                当前页面只演示用户会话和十九个业务步骤。实际状态由 Hono Store 维护。
              </Paragraph>
            </div>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              {verified ? (
                <Space wrap>
                  <Tag color="success">已登录 userId {userId}</Tag>
                  <Text type="secondary">JWT 会话已建立</Text>
                  <Button onClick={() => reset().catch(error => messageApi.error(error instanceof Error ? error.message : String(error)))}>退出登录</Button>
                </Space>
              ) : (
                <>
                  <Space wrap>
                    <Input
                      placeholder="账号"
                      value={account}
                      onChange={event => setAccount(event.target.value)}
                    />
                    <Input.Password
                      placeholder="密码"
                      value={password}
                      onChange={event => setPassword(event.target.value)}
                    />
                    <Button type="primary" onClick={login}>
                      登录
                    </Button>
                  </Space>
                  <Alert
                    type="info"
                    showIcon
                    message="实验账号已预置"
                    description="账号和密码都是 123，登录成功后由 Hono 使用 JWT Cookie 维护 userId 1。"
                  />
                </>
              )}
            </Space>
          </Space>
        </Card>

        <Card title="Hono Store 实时状态" style={{ marginTop: 20 }}>
          {health?.users?.['1'] ? (
            <Space wrap>
              <Tag color="blue">lifecycle {health.lifecycle}</Tag>
              <Tag color={health.users['1'].presence.state === 'online' ? 'green' : 'default'}>presence {health.users['1'].presence.state}</Tag>
              <Tag>Kasm {health.users['1'].kasmvnc.state}</Tag>
              <Tag>Chrome {health.users['1'].chrome.ready ? 'ready' : '等待'}</Tag>
              <Tag>Extension {health.users['1'].extension.state}</Tag>
              <Tag>WebChat {health.users['1'].webchat.ready ? 'ready' : '等待'}</Tag>
              <Tag>Codex {health.users['1'].codex ? '使用中' : '未连接'}</Tag>
              <Tag>话题 {health.users['1'].topics}</Tag>
            </Space>
          ) : <Text type="secondary">{verified ? '正在连接 Hono 10010...' : '登录后查看服务端状态'}</Text>}
        </Card>


        <Card title="项目连续端口" style={{ marginTop: 20 }}>
          <Space wrap>
            <Tooltip title="Hono 主服务，已部署到云端 /www/wwwroot/extends-ssh/10010">
              <Tag color="green">10010 Hono · 已运行</Tag>
            </Tooltip>
            <Tooltip title="当前 React 页面已经部署到云端 10011">
              <Tag color="blue">10011 Web · 已运行</Tag>
            </Tooltip>
            <Tooltip title="项目级 Mihomo SOCKS5 代理，只服务本项目 Chrome">
              <Tag color="green">10012 VPN · 已运行</Tag>
            </Tooltip>
            <Tooltip title="Remote Desktop Commander 项目服务，接入后使用连续端口">
              <Tag>10013 Commander · 待接入</Tag>
            </Tooltip>
            <Tooltip title="项目 KasmVNC Chrome，监听云端 10014">
              <Tag color="green">10014 Kasm · 已运行</Tag>
            </Tooltip>
          </Space>
        </Card>

        <Card style={{ marginTop: 20 }}>
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Space wrap>
              <Text strong>当前进度</Text>
            <Tag color={observedProgress >= 0 ? 'blue' : 'default'}>
                {observedProgress >= 0 ? (observedProgress >= steps.length ? steps.length : observedProgress + 1) + ' / ' + steps.length : '等待 Hono 状态'}
              </Tag>
            <Text type="secondary">{progressDescription}</Text>
            </Space>
            <Divider style={{ margin: 0 }} />
            <Steps
              current={observedCurrent}
              direction="vertical"
              items={steps.map((step, index) => ({
                title: String(index + 1).padStart(2, '0') + ' ' + step.title,
                description: (
                  <Space direction="vertical" size="small" style={{ width: '100%', paddingBottom: 18 }}>
                    <Text>{step.summary}</Text>
                    <Collapse
                      size="small"
                      items={[{
                        key: 'errors',
                        label: '可能错误 ' + step.errors.length + ' 项',
                        children: (
                          <ul style={{ margin: 0, paddingLeft: 20 }}>
                            {step.errors.map(error => <li key={error}>{error}</li>)}
                          </ul>
                        ),
                      }]}
                    />
                  </Space>
                ),
              }))}
            />
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}
