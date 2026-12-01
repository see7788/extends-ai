import 'antd/dist/reset.css';
import { App, Button, Card, Form, Input, Tabs, Typography } from 'antd';
import { hc } from 'hono/client';
import { useAsyncFn } from 'react-use';
import { useState } from 'react';
import type auth from 'webchat-codex-hono/slices/auth';

const api = hc<typeof auth.app>('/', { init: { credentials: 'include' } });
const defaultTarget = '/webchat-codex-honoweb/';

const getTarget = () => {
    const target = new URLSearchParams(window.location.search).get('returnTo');
    if (!target || !target.startsWith('/') || target.startsWith('//')) return defaultTarget;
    try {
        const url = new URL(target, window.location.origin);
        if (url.origin !== window.location.origin) return defaultTarget;
        return `${url.pathname}${url.search}${url.hash}`;
    } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        return defaultTarget;
    }
};

export default function AuthPage() {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [form] = Form.useForm();
    const [state, submit] = useAsyncFn(async (values: Record<string, string>) => {
        if (mode === 'register' && values.password !== values.confirmPassword) throw new Error('Passwords do not match');
        const response = mode === 'login'
            ? await api.login.$post({ json: { admin: values.admin, password: values.password } })
            : await api.register.$post({ json: { admin: values.admin, password: values.password } });
        const body = await response.json().catch(error => {
            if (!(error instanceof SyntaxError)) throw error;
            return {};
        }) as { error?: string };
        if (!response.ok) throw new Error(body.error ?? `Request failed (${response.status})`);
        window.location.assign(getTarget());
    }, [mode]);

    return <App>
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
            <Card style={{ width: '100%', maxWidth: 420 }}>
                <Typography.Title level={3} style={{ marginTop: 0 }}>WebChat Codex</Typography.Title>
                <Tabs activeKey={mode} items={[{ key: 'login', label: 'Sign in' }, { key: 'register', label: 'Register' }]} onChange={key => setMode(key as 'login' | 'register')} />
                <Form form={form} layout="vertical" onFinish={submit}>
                    <Form.Item name="admin" label="Account" rules={[{ required: true, message: 'Enter your account' }]}><Input autoComplete="username" /></Form.Item>
                    <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Enter your password' }]}><Input.Password autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Form.Item>
                    {mode === 'register' && <Form.Item name="confirmPassword" label="Confirm password" rules={[{ required: true, message: 'Confirm your password' }]}><Input.Password autoComplete="new-password" /></Form.Item>}
                    {state.error && <Typography.Text type="danger">{state.error.message}</Typography.Text>}
                    <Button type="primary" htmlType="submit" loading={state.loading} block style={{ marginTop: 16 }}>{mode === 'login' ? 'Sign in' : 'Register'}</Button>
                </Form>
            </Card>
        </div>
    </App>;
}