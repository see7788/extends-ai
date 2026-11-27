import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createNodeWebSocket } from '@hono/node-ws';
import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import users from '../../users/index.ts';
import { asError, ChatGPTError } from './sdk/errors.ts';
import { createChatGPT } from './sdk/index.ts';
import type { ChatGPTClient, StreamResponseOptions } from './sdk/types.ts';
import createCredentialEncryption from './keyring.ts';

type UpgradeWebSocket = ReturnType<typeof createNodeWebSocket>['upgradeWebSocket'];

const responseCreateSchema = z.object({
    model: z.string().trim().min(1),
    input: z.union([
        z.string(),
        z.array(z.object({
            role: z.enum(['user', 'assistant', 'developer']),
            content: z.string(),
        }).strict()).min(1),
    ]),
    instructions: z.string().optional(),
    stream: z.literal(true),
    store: z.literal(false),
}).strict();

type ResponseCreate = z.infer<typeof responseCreateSchema>;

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

export default (upgradeWebSocket: UpgradeWebSocket) => {
    const app = new Hono<{
        Variables: Record<'userId' | 'jwt', string>;
    }>();

    app.use('*', users.middleware);

    app.get('/siwc/session', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).getSession());
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
    });

    app.post('/siwc/sign-in', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).signIn({ signal: context.req.raw.signal }));
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
    });

    app.get('/siwc/profiles', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).listProfiles());
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
    });

    app.post('/siwc/profiles/:profileId', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).selectProfile(context.req.param('profileId')));
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
    });

    app.get('/siwc/models', async (context) => {
        try {
            return context.json(await clientFor(context.get('userId')).listModels({ signal: context.req.raw.signal }));
        } catch (error) {
            return context.json({ error: asError(error).toJSON() }, 400);
        }
    });

    app.post('/siwc/disconnect', async (context) => {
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
        '/responses',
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
                    const controller = new AbortController();
                    requestController = controller;
                    void streamFor(userId, parsed.data, controller.signal, (responseEvent) => {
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
        '/responses',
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
                const request: ResponseCreate = context.req.valid('json');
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

    return app;
};
