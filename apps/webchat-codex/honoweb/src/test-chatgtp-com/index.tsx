import { Alert, App, Button, Card, Col, Input, Layout, List, Row, Space, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import bindWindow, { type ChatGptRuntime } from './sdk';

type Conversation = {
    id: string;
    title: string;
    create_time: number;
    update_time: number;
};

export default function TestChatGPT() {
    const [runtime, setRuntime] = useState<ChatGptRuntime>();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [prompt, setPrompt] = useState('');
    const [answer, setAnswer] = useState('');
    const [status, setStatus] = useState<'checking' | 'ready' | 'error'>('checking');
    const [error, setError] = useState<string>();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        try {
            setRuntime(bindWindow(runtime => runtime));
            setStatus('ready');
        } catch (reason) {
            setStatus('error');
            setError(reason instanceof Error ? reason.message : String(reason));
        }
    }, []);

    useEffect(() => {
        if (!runtime) return;
        runtime.request('/backend-api/conversations?offset=0&limit=20&order=updated').then(response => {
            if (response.status < 200 || response.status >= 300) throw new Error(`Conversation request failed with status ${response.status}`);
            const result = JSON.parse(response.body) as { items: Conversation[] };
            setConversations(result.items);
        }).catch(reason => {
            setStatus('error');
            setError(reason instanceof Error ? reason.message : String(reason));
        });
    }, [runtime]);

    const submit = async () => {
        if (!runtime || !prompt.trim() || loading) return;
        setLoading(true);
        setError(undefined);
        setAnswer('');
        try {
            const requirementsResponse = await runtime.request('/backend-api/sentinel/chat-requirements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: '{}',
            });
            if (requirementsResponse.status < 200 || requirementsResponse.status >= 300) throw new Error(`Chat requirements failed with status ${requirementsResponse.status}`);
            const requirements = JSON.parse(requirementsResponse.body) as { token?: string };
            const response = await runtime.stream('/backend-api/f/conversation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(requirements.token ? { 'Openai-Sentinel-Chat-Requirements-Token': requirements.token } : {}),
                },
                body: JSON.stringify({
                    action: 'next',
                    messages: [{
                        id: crypto.randomUUID(),
                        author: { role: 'user' },
                        content: { content_type: 'text', parts: [prompt.trim()] },
                    }],
                    parent_message_id: crypto.randomUUID(),
                    model: 'auto',
                    timezone_offset_min: new Date().getTimezoneOffset(),
                    history_and_training_disabled: false,
                    supports_buffering: true,
                }),
            });
            if (response.status < 200 || response.status >= 300) throw new Error(`Conversation request failed with status ${response.status}`);
            const reader = response.body.getReader();
            let buffer = '';
            let text = '';
            for (;;) {
                const chunk = await reader.read();
                buffer += chunk.value ?? '';
                const lines = buffer.split(/\r?\n/);
                buffer = lines.pop() ?? '';
                for (const line of lines) {
                    if (!line.startsWith('data:')) continue;
                    const data = line.slice(5).trim();
                    if (!data || data === '[DONE]') continue;
                    const event = JSON.parse(data) as { message?: { content?: { parts?: unknown[] } }; content?: { parts?: unknown[] } };
                    const parts = event.message?.content?.parts ?? event.content?.parts;
                    if (!Array.isArray(parts)) continue;
                    text = parts.filter((part): part is string => typeof part === 'string').join('');
                    setAnswer(text);
                }
                if (chunk.done) break;
            }
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : String(reason));
        } finally {
            setLoading(false);
        }
    };

    return <App>
        <Layout style={{ minHeight: '100vh', padding: 24 }}>
            <Typography.Title level={2}>ChatGPT Runtime Test</Typography.Title>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <Space>
                    <Typography.Text>扩展运行环境</Typography.Text>
                    <Tag color={status === 'ready' ? 'green' : status === 'checking' ? 'blue' : 'red'}>{status}</Tag>
                </Space>
                {error && <Alert type="error" showIcon message={error} />}
                <Row gutter={24}>
                    <Col xs={24} lg={8}>
                        <Card title="话题列表">
                            <List dataSource={conversations} locale={{ emptyText: '暂无话题' }} renderItem={item => <List.Item>{item.title || item.id}</List.Item>} />
                        </Card>
                    </Col>
                    <Col xs={24} lg={16}>
                        <Card title="对话">
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <Input.TextArea value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="输入问题" autoSize={{ minRows: 4, maxRows: 10 }} />
                <Button type="primary" onClick={submit} loading={loading} disabled={!runtime || !prompt.trim()}>发送</Button>
                                <Typography.Paragraph style={{ whiteSpace: 'pre-wrap', minHeight: 120 }}>{answer || '等待回答'}</Typography.Paragraph>
                            </Space>
                        </Card>
                    </Col>
                </Row>
            </Space>
        </Layout>
    </App>;
}
