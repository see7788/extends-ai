import axios, { type AxiosInstance } from 'axios';

const sdk = axios.create({
  withCredentials: true,
}) as AxiosInstance & {
  /** 获取历史话题列表 */
  getConversations(query?: {
    offset?: number;
    limit?: number;
    order?: 'updated' | 'created';
  }): Promise<{
    items: Array<{
      id: string;
      title: string;
      create_time: number;
      update_time: number;
    }>;
    total: number;
    limit: number;
    offset: number;
    has_missing_conversations: boolean;
  }>;

  /** 获取发送消息前所需的 Sentinel 风控校验令牌 */
  getChatRequirements(): Promise<{
    token?: string;
    persona?: string;
    turnstile?: { required: boolean; dx?: string };
    proofofwork?: { required: boolean; seed?: string; difficulty?: string };
  }>;

  /** 发送对话消息并获取原始 SSE 字节流 */
  sendConversation(
    payload: {
      action: 'next' | 'variant';
      messages: Array<{
        id: string;
        author: { role: 'user' | 'assistant' | 'system' };
        content: { content_type: 'text'; parts: string[] };
      }>;
      parent_message_id: string;
      model: string;
      conversation_id?: string;
      timezone_offset_min?: number;
      history_and_training_disabled?: boolean;
      supports_buffering?: boolean;
      [key: string]: unknown;
    },
    sentinelToken?: string
  ): Promise<ReadableStream<Uint8Array>>;
};

let cachedToken: string | null = null;

sdk.interceptors.request.use(async (config) => {
  if (!cachedToken && config.url !== '/api/auth/session') {
    const { data } = await axios.get<{ accessToken?: string }>('/api/auth/session', {
      withCredentials: true,
    });
    if (!data?.accessToken) throw new Error('Unauthorized');
    cachedToken = data.accessToken;
  }
  if (cachedToken) {
    config.headers.set('Authorization', `Bearer ${cachedToken}`);
  }
  return config;
});

sdk.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as typeof error.config & { _retry?: boolean };
    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;
      cachedToken = null;
      return sdk(original);
    }
    return Promise.reject(error);
  }
);

sdk.getConversations = async (query) => {
  const { data } = await sdk.get('/backend-api/conversations', {
    params: {
      offset: query?.offset ?? 0,
      limit: query?.limit ?? 28,
      order: query?.order ?? 'updated',
    },
  });
  return data;
};

sdk.getChatRequirements = async () => {
  const { data } = await sdk.post('/backend-api/sentinel/chat-requirements', {});
  return data;
};

sdk.sendConversation = async (payload, sentinelToken) => {
  const { data } = await sdk.post('/backend-api/f/conversation', payload, {
    adapter: 'fetch',
    responseType: 'stream',
    headers: sentinelToken
      ? { 'Openai-Sentinel-Chat-Requirements-Token': sentinelToken }
      : undefined,
  });
  return data;
};

export default sdk;