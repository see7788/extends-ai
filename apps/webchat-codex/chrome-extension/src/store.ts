import { immer } from 'zustand/middleware/immer';
import { create } from 'zustand';

export default create<{
  // 当前 ChatGPT 页面是否已登录。
  loggedIn: boolean;
  // 页面 Network 层捕获到的 prepare 请求模板。
  prepare: {
    url: string;
    method: string;
    headers: Record<string, string>;
    body: string;
  } | null;
  // 页面 Network 层捕获到的 conversation 请求模板。
  conversation: {
    url: string;
    method: string;
    headers: Record<string, string>;
    body: string;
  } | null;
  // 当前正在执行的请求取消句柄。
  requests: Record<string, AbortController>;
  // 保存页面 Network 层实际捕获的请求模板。
  capture(message: {
    type: 'conversation.prepare.request' | 'conversation.request';
    url: string;
    method: string;
    headers: Record<string, string>;
    body: string;
  }): boolean;
  // 接收入口转交的 Network 捕获消息。
  receive(message: unknown): boolean;
  // 使用调用者提供的真实请求原样发起 ChatGPT 请求。
  request(
    requestId: string,
    request: {
      url: string;
      method: string;
      headers: Record<string, string>;
      body: string;
    },
    signal?: AbortSignal,
  ): Promise<Response>;
  // 取消扩展当前正在执行的请求。
  cancel(requestId: string): boolean;
  // 检查当前页面的 ChatGPT 登录状态。
  checkSession(signal?: AbortSignal): Promise<unknown>;
  // 获取当前 ChatGPT 会话列表。
  listConversations(signal?: AbortSignal): Promise<unknown>;
  // 停止 ChatGPT 当前话题的服务端响应。
  stopConversation(conversationId: string, requestId: string, signal?: AbortSignal): Promise<Response>;
  // 按 SSE 数据块逐个解析并交给调用者。
  parseSse(response: Response, onData: (event: { event?: string; data: string | unknown }) => void, signal?: AbortSignal): Promise<void>;
}>()(immer((set, get) => ({
  // 当前 ChatGPT 页面是否已登录。
  loggedIn: false,
  // 页面 Network 层捕获到的 prepare 请求模板。
  prepare: null,
  // 页面 Network 层捕获到的 conversation 请求模板。
  conversation: null,
  // 当前正在执行的请求取消句柄。
  requests: {},
  // 保存页面 Network 层实际捕获的请求模板。
  capture(message) {
    try {
      const url = new URL(message.url);
      if (url.protocol !== 'https:' || (url.hostname !== 'chatgpt.com' && !url.hostname.endsWith('.chatgpt.com'))) return false;
      if (message.method !== 'POST') return false;
      if (message.type === 'conversation.prepare.request' && url.pathname !== '/backend-api/f/conversation/prepare') return false;
      if (message.type === 'conversation.request' && url.pathname !== '/backend-api/f/conversation') return false;
      const headers = Object.fromEntries(Object.entries(message.headers).filter(([key]) => key.toLowerCase() !== 'cookie' && key.toLowerCase() !== 'content-length'));
      if (!Object.values(headers).every((value) => typeof value === 'string')) return false;
      const request = { url: message.url, method: message.method, headers, body: message.body };
      if (message.type === 'conversation.prepare.request') set((state) => { state.prepare = request; });
      else set((state) => { state.conversation = request; });
      return true;
    } catch {
      return false;
    }
  },
  // 接收入口转交的 Network 捕获消息。
  receive(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) return false;
    const value = message as Record<string, unknown>;
    if (value.source !== 'responses-chrome-page-network' && value.source !== 'responses-chrome-debugger') return false;
    if (
      (value.type !== 'conversation.prepare.request' && value.type !== 'conversation.request') ||
      typeof value.url !== 'string' ||
      typeof value.method !== 'string' ||
      typeof value.headers !== 'object' ||
      value.headers === null ||
      Array.isArray(value.headers) ||
      !Object.values(value.headers).every((item) => typeof item === 'string') ||
      typeof value.body !== 'string'
    ) return false;
    return get().capture({
      type: value.type,
      url: value.url,
      method: value.method,
      headers: value.headers as Record<string, string>,
      body: value.body,
    });
  },
  // 使用调用者提供的真实请求原样发起 ChatGPT 请求。
  request(requestId, request, signal) {
    if (get().requests[requestId] !== undefined) return Promise.reject(new Error(`请求编号已存在：${requestId}`));
    let url: URL;
    try {
      url = new URL(request.url);
    } catch {
      return Promise.reject(new Error('ChatGPT 请求 URL 无效'));
    }
    if (url.protocol !== 'https:' || (url.hostname !== 'chatgpt.com' && !url.hostname.endsWith('.chatgpt.com'))) return Promise.reject(new Error('ChatGPT 请求目标无效'));
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener('abort', abort, { once: true });
    set((state) => { state.requests[requestId] = controller; });
    return fetch(request.url, {
      method: request.method,
      headers: Object.fromEntries(Object.entries(request.headers).filter(([key]) => key.toLowerCase() !== 'cookie' && key.toLowerCase() !== 'content-length')),
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
      credentials: 'include',
      signal: controller.signal,
    }).finally(() => {
      signal?.removeEventListener('abort', abort);
      set((state) => { delete state.requests[requestId]; });
    });
  },
  // 取消扩展当前正在执行的请求。
  cancel(requestId) {
    const controller = get().requests[requestId];
    if (controller === undefined) return false;
    controller.abort();
    return true;
  },
  // 检查当前页面的 ChatGPT 登录状态。
  async checkSession(signal) {
    set((state) => {
      state.loggedIn = false;
      state.prepare = null;
      state.conversation = null;
    });
    try {
      const response = await fetch('https://chatgpt.com/api/auth/session', { credentials: 'include', signal });
      if (!response.ok) throw new Error(`ChatGPT session 请求失败：${response.status}`);
      const value = await response.json();
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('ChatGPT session 响应格式无效');
      const body = value as { user?: unknown };
      set((state) => { state.loggedIn = Boolean(body.user); });
      return body;
    } catch (error) {
      set((state) => {
        state.loggedIn = false;
        state.prepare = null;
        state.conversation = null;
      });
      throw error;
    }
  },
  // 获取当前 ChatGPT 会话列表。
  async listConversations(signal) {
    const response = await fetch('https://chatgpt.com/backend-api/conversations?offset=0&limit=20&order=updated', {
      credentials: 'include',
      signal,
    });
    if (!response.ok) throw new Error(`ChatGPT conversations 请求失败：${response.status}`);
    return response.json();
  },
  // 停止 ChatGPT 当前话题的服务端响应。
  stopConversation(conversationId, requestId, signal) {
    const headers = Object.fromEntries(Object.entries(get().conversation?.headers ?? get().prepare?.headers ?? {}).filter(([key]) => key.toLowerCase() !== 'cookie' && key.toLowerCase() !== 'content-length'));
    return get().request(requestId, {
      url: 'https://chatgpt.com/backend-api/stop_conversation',
      method: 'POST',
      headers: { ...headers, accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify({ conversation_id: conversationId, exclude_async_types: [] }),
    }, signal);
  },
  // 按 SSE 数据块逐个解析并交给调用者。
  async parseSse(response, onData, signal) {
    if (!response.ok) throw new Error(`ChatGPT response 请求失败：${response.status}`);
    if (response.body === null) throw new Error('ChatGPT response body 为空');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    const emit = (block: string): void => {
      const lines = block.split(/\r?\n/);
      const event = lines.find((line) => line.startsWith('event:'))?.slice(6).trim();
      const data = lines.filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim()).join('\n');
      if (!data || data === '[DONE]') return;
      if (event === 'delta_encoding') {
        onData({ event, data });
        return;
      }
      try {
        onData(event === undefined ? { data: JSON.parse(data) } : { event, data: JSON.parse(data) });
      } catch {
        onData(event === undefined ? { data } : { event, data });
      }
    };
    const abort = () => { void reader.cancel(); };
    signal?.addEventListener('abort', abort, { once: true });
    try {
      for (;;) {
        if (signal?.aborted) throw new Error('ChatGPT response 流已取消');
        const chunk = await reader.read();
        buffer += decoder.decode(chunk.value ?? new Uint8Array(), { stream: !chunk.done });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() ?? '';
        for (const block of blocks) emit(block);
        if (chunk.done) {
          if (buffer) emit(buffer);
          break;
        }
      }
    } finally {
      signal?.removeEventListener('abort', abort);
    }
  },
})));
