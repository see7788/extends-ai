import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createNodeWebSocket } from '@hono/node-ws';
import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import users from '../../auth/index.ts';
import { asError, ChatGPTError } from './sdk/errors.ts';
import { createChatGPT } from './sdk/index.ts';
import type { ChatGPTClient, StreamResponseOptions } from './sdk/types.ts';
import createCredentialEncryption from './keyring.ts';

const responseCreateSchema = z.object({
    model: z.string(),
    stream: z.boolean(),
    service_tier: z.string().optional(),
    instructions: z.string().optional(),
    input: z.array(z.object({
        type: z.enum([
            'additional_tools',
            'message',
            'agent_message',
            'reasoning',
            'local_shell_call',
            'function_call',
            'tool_search_call',
            'function_call_output',
            'custom_tool_call',
            'custom_tool_call_output',
            'tool_search_output',
            'web_search_call',
            'image_generation_call',
            'compaction',
            'configuration_update',
            'compaction_trigger',
            'context_compaction',
            'other',
        ]),
    }).passthrough()),
    tools: z.json().optional(),
    tool_choice: z.string(),
    parallel_tool_calls: z.boolean(),
    reasoning: z.object({
        effort: z.union([z.string(), z.number()]).optional(),
        summary: z.enum(['auto', 'concise', 'detailed', 'none']).optional(),
        context: z.enum(['auto', 'current_turn', 'all_turns']).optional(),
    }).strict().optional(),
    store: z.boolean(),
    stream_options: z.object({
        reasoning_summary_delivery: z.literal('sequential_cutoff'),
    }).strict().optional(),
    include: z.array(z.string()),
    prompt_cache_key: z.string().optional(),
    prompt_cache_options: z.object({
        ttl: z.string(),
    }).strict().optional(),
    text: z.object({
        verbosity: z.enum(['low', 'medium', 'high']).optional(),
        format: z.object({
            type: z.literal('json_schema'),
            strict: z.boolean(),
            schema: z.json(),
            name: z.string(),
        }).strict().optional(),
    }).strict().optional(),
    client_metadata: z.record(z.string(), z.string()).optional(),
    access_programs: z.object({
        cyber: z.enum(['standard', 'daybreak_blue', 'daybreak_red']),
    }).strict().optional(),
    request_country: z.string().optional(),
}).strict();

type ResponseCreate = z.infer<typeof responseCreateSchema>;
type SiwcResponseCreate = Omit<StreamResponseOptions, 'signal' | 'onDelta' | 'onEvent'>;

const toSiwcResponseCreate = (request: ResponseCreate): SiwcResponseCreate => {
    if (request.stream !== true) throw new ChatGPTError('unsupported_capability', '当前 Responses 路由只支持流式请求。');
    if (request.store !== false) throw new ChatGPTError('unsupported_capability', '当前 Responses 路由要求 store 为 false。');
    if (request.tools !== undefined || request.tool_choice !== 'none' || request.parallel_tool_calls) {
        throw new ChatGPTError('unsupported_capability', '当前 SIWC 路由只支持文本消息，不支持工具调用。');
    }
    if (request.input.length === 0 || request.input.some((item) => item.type !== 'message')) {
        throw new ChatGPTError('unsupported_capability', '当前 SIWC 路由只支持 message 文本输入。');
    }
    const input = request.input.map((item) => item as {
        role?: unknown;
        content?: unknown;
    });
    if (input.some((item) => !['user', 'assistant', 'developer'].includes(String(item.role)) || typeof item.content !== 'string')) {
        throw new ChatGPTError('invalid_request', 'message 必须包含 user、assistant 或 developer 角色以及文本 content。');
    }
    return {
        model: request.model,
        input: input as Array<{ role: 'user' | 'assistant' | 'developer'; content: string }>,
        ...(request.instructions === undefined ? {} : { instructions: request.instructions }),
    };
};

const clients = new Map<string, ChatGPTClient>();
const activeRequests = new Map<string, AbortController>();

const clientFor = (userId: string) => {
    const existing = clients.get(userId);
    if (existing !== undefined) return existing;
    const client = createChatGPT({
        appName: 'WebChat Codex',
        appId: 'webchat-codex',
        redirectPort: 0,
        storageDir: join(
            homedir(),
            '.config',
            'webchat-codex',
            'siwc',
            createHash('sha256').update(userId).digest('hex'),
        ),
        credentialEncryption: createCredentialEncryption(userId),
    });
    clients.set(userId, client);
    return client;
};

const errorMessage = (error: unknown) => ({
    type: 'error',
    error: asError(error).toJSON(),
});

const writeEvent = (send: (stringify: string) => void, event: Record<string, unknown>) => {
    send(JSON.stringify(event));
};

const streamFor = async (
    userId: string,
    options: Omit<StreamResponseOptions, 'signal' | 'onDelta'>,
    signal: AbortSignal,
    onEvent: (event: Record<string, unknown>) => void,
) => {
    if (activeRequests.has(userId)) throw new ChatGPTError('connection_busy', 'A response is already running for this user.');
    const controller = new AbortController();
    activeRequests.set(userId, controller);
    try {
        return await clientFor(userId).streamResponse({
            ...options,
            signal: AbortSignal.any([signal, controller.signal]),
            onEvent,
        });
    } finally {
        if (activeRequests.get(userId) === controller) activeRequests.delete(userId);
    }
};

const app = new Hono<{
    Variables: Record<'userId' | 'jwt', string>;
}>();

const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });

app.use('/v1/*', users.cookieMiddleware);

app.get('/v1/siwc/session', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).getSession());
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
});

app.post('/v1/siwc/sign-in', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).signIn({ signal: context.req.raw.signal }));
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
});

app.get('/v1/siwc/profiles', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).listProfiles());
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
});

app.post('/v1/siwc/profiles/:profileId', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).selectProfile(context.req.param('profileId')));
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
});

app.get('/v1/siwc/models', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).listModels({ signal: context.req.raw.signal }));
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
});

app.post('/v1/siwc/disconnect', async (context) => {
        try {
            activeRequests.get(context.get('userId'))?.abort();
            activeRequests.delete(context.get('userId'));
            await clientFor(context.get('userId')).disconnect();
            return context.body(null, 204);
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
});

app.get(
        '/v1/responses',
        upgradeWebSocket((context) => {
            const userId = context.get('userId');
            let sendCodexSocket: (stringify: string) => void = () => undefined;
            let requestController: AbortController | undefined;
            return {
                onOpen(_event, socket) {
                    sendCodexSocket = (stringify) => {
                        if (socket.readyState === 1) socket.send(stringify);
                    };
                },
                onMessage(event) {
                    let body: unknown;
                    try {
                        body = JSON.parse(event.data.toString());
                    } catch {
                        writeEvent(sendCodexSocket, {
                            type: 'error',
                            error: { code: 'invalid_json', message: '请求不是有效的 JSON。', retryable: false },
                        });
                        return;
                    }
                    const parsed = responseCreateSchema.safeParse(body);
                    if (!parsed.success) {
                        writeEvent(sendCodexSocket, {
                            type: 'error',
                            error: { code: 'invalid_request', message: '请求格式不符合 Responses API 的文本输入要求。', retryable: false },
                        });
                        return;
                    }
                    if (requestController !== undefined) {
                        writeEvent(sendCodexSocket, errorMessage(new ChatGPTError('connection_busy', '已有响应正在进行。')));
                        return;
                    }
                    let request: SiwcResponseCreate;
                    try {
                        request = toSiwcResponseCreate(parsed.data);
                    } catch (error) {
                        writeEvent(sendCodexSocket, errorMessage(error));
                        return;
                    }
                    const controller = new AbortController();
                    requestController = controller;
                    void streamFor(userId, request, controller.signal, (responseEvent) => {
                        writeEvent(sendCodexSocket, responseEvent);
                    }).catch((error) => {
                        writeEvent(sendCodexSocket, errorMessage(error));
                    }).finally(() => {
                        if (requestController === controller) requestController = undefined;
                    });
                },
                onClose() {
                    requestController?.abort();
                },
            };
        }),
);

app.post(
        '/v1/responses',
        zValidator('json', responseCreateSchema),
        (context) => streamSSE(context, async (stream) => {
            const userId = context.get('userId');
            let writes = Promise.resolve();
            const queueEvent = (event: Record<string, unknown>) => {
                writes = writes.then(() => stream.writeSSE({
                    event: typeof event.type === 'string' ? event.type : undefined,
                    data: JSON.stringify(event),
                }));
            };
            try {
                const request = toSiwcResponseCreate(context.req.valid('json'));
                await streamFor(userId, request, context.req.raw.signal, queueEvent);
                await writes;
            } catch (error) {
                await writes.catch(() => undefined);
                await stream.writeSSE({
                    event: 'error',
                    data: JSON.stringify(errorMessage(error)),
                }).catch(() => undefined);
            }
        }),
);

export default { app, injectWebSocket };
