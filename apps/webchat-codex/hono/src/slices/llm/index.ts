
import { createNodeWebSocket } from '@hono/node-ws';
import auth from "../auth"
import sdk from "../auth/sdk"
import { streamSSE } from 'hono/streaming';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import store from '../../store';
import Peer, { type DataConnection } from 'peerjs';
import type { ResponseCreateParamsStreaming, ResponseStreamEvent } from 'openai/resources/responses/responses';
import declare from '../../declare/__declare__';

// import { hc } from 'hono/client';
const base = sdk.createFactory().createApp()
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app: base });
const responseRequestValidator = z.custom<ResponseCreateParamsStreaming>(value => z.object({
    model: z.string(),
    stream: z.literal(true),
    service_tier: z.string().optional(),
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
}).strict().safeParse(value).success);
const peerConnections = new Map<string, { peer: Peer; connection: DataConnection }>();
const getPeerConnection = async (peerId: string): Promise<DataConnection> => {
    const existing = peerConnections.get(peerId);
    if (existing?.connection.open) return existing.connection;
    existing?.peer.destroy();
    const peer = new Peer(declare.peerjs);
    const connection = await new Promise<DataConnection>((resolve, reject) => {
        peer.once('open', () => {
            const next = peer.connect(peerId, { reliable: true });
            next.once('open', () => resolve(next));
            next.once('error', reject);
        });
        peer.once('error', reject);
    });
    peerConnections.set(peerId, { peer, connection });
    const clear = () => {
        if (peerConnections.get(peerId)?.connection === connection) peerConnections.delete(peerId);
        peer.destroy();
    };
    connection.once('close', clear);
    connection.once('error', clear);
    return connection;
};
const bearerMiddleware = sdk.createFactory().createMiddleware(async (context, next) => {
    const authorization = context.req.header('Authorization');
    const token = authorization?.startsWith('Bearer ')
        ? authorization.slice('Bearer '.length).trim()
        : undefined;
    if (!token) {
        context.header('Content-Type', 'text/event-stream; charset=utf-8');
        return context.body(`event: error\ndata: ${JSON.stringify({ type: 'error', code: 'invalid_api_key', message: 'Unauthorized', param: null })}\n\n`, 401);
    }
    try {
        const payload = await sdk.authTools.jwt.verify(token);
        if (!store.getState().users[payload.sub]) {
            context.header('Content-Type', 'text/event-stream; charset=utf-8');
            return context.body(`event: error\ndata: ${JSON.stringify({ type: 'error', code: 'invalid_api_key', message: 'Unauthorized', param: null })}\n\n`, 401);
        }
        context.set('userId', payload.sub);
        context.set('peerId', store.getState().users[payload.sub]?.llm?.codex.peerId);
        return next();
    } catch {
        context.header('Content-Type', 'text/event-stream; charset=utf-8');
        return context.body(`event: error\ndata: ${JSON.stringify({ type: 'error', code: 'invalid_api_key', message: 'Unauthorized', param: null })}\n\n`, 401);
    }
})
const codexapp = sdk.createFactory().createApp().basePath("/llm")
    .post('/sse/v1/responses', bearerMiddleware,
        zValidator('json', responseRequestValidator, (result, context) => {
            if (!result.success) {
                context.header('Content-Type', 'text/event-stream; charset=utf-8');
                return context.body(`event: error\ndata: ${JSON.stringify({ type: 'error', code: 'invalid_request_error', message: result.error.message, param: null })}\n\n`, 400);
            }
        }),
        context => streamSSE(context, async stream => {
            const peerId = context.get('peerId');
            if (!peerId) {
                await stream.writeSSE({ event: 'error', data: JSON.stringify({ type: 'error', code: 'peer_unavailable', message: 'LLM peer is not connected', param: null }) });
                return;
            }
            let connection: DataConnection;
            try {
                connection = await getPeerConnection(peerId);
            } catch (error) {
                await stream.writeSSE({ event: 'error', data: JSON.stringify({ type: 'error', code: 'peer_error', message: error instanceof Error ? error.message : String(error), param: null }) });
                return;
            }
            await new Promise<void>((resolve, reject) => {
                const request: ResponseCreateParamsStreaming = context.req.valid('json');
                const onData = async (value: unknown) => {
                    const event = value as ResponseStreamEvent;
                    await stream.writeSSE({ event: event.type, data: JSON.stringify(event) });
                    if (event.type === 'response.completed' || event.type === 'response.failed' || event.type === 'error') {
                        connection.off('data', onData);
                        resolve();
                    }
                };
                const onError = (error: Error) => {
                    connection.off('data', onData);
                    reject(error);
                };
                connection.on('data', onData);
                connection.once('error', onError);
                connection.send(request);
            }).catch(async error => {
                await stream.writeSSE({ event: 'error', data: JSON.stringify({ type: 'error', code: 'peer_error', message: error instanceof Error ? error.message : String(error), param: null }) });
            });
        }))
    .get('/ws/v1/responses', bearerMiddleware, upgradeWebSocket(context => {
        const peerId = context.get('peerId');
        return {
            async onMessage(event, socket) {
                if (!peerId) {
                    socket.send(JSON.stringify({ type: 'error', code: 'peer_unavailable', message: 'LLM peer is not connected', param: null }));
                    return;
                }
                let request: ResponseCreateParamsStreaming;
                try {
                    const result = responseRequestValidator.safeParse(JSON.parse(event.data.toString()));
                    if (!result.success) {
                        socket.send(JSON.stringify({ type: 'error', code: 'invalid_request_error', message: result.error.message, param: null }));
                        return;
                    }
                    request = result.data;
                } catch (error) {
                    socket.send(JSON.stringify({ type: 'error', code: 'invalid_request_error', message: error instanceof Error ? error.message : String(error), param: null }));
                    return;
                }
                let connection: DataConnection;
                try {
                    connection = await getPeerConnection(peerId);
                } catch (error) {
                    socket.send(JSON.stringify({ type: 'error', code: 'peer_error', message: error instanceof Error ? error.message : String(error), param: null }));
                    return;
                }
                const onData = (value: unknown) => {
                    const response = value as ResponseStreamEvent;
                    socket.send(JSON.stringify(response));
                    if (response.type === 'response.completed' || response.type === 'response.failed' || response.type === 'error') connection.off('data', onData);
                };
                connection.on('data', onData);
                connection.once('error', error => {
                    connection.off('data', onData);
                    socket.send(JSON.stringify({ type: 'error', code: 'peer_error', message: error.message, param: null }));
                });
                connection.send(request);
            },
        };
    }))
    .post('/token/refresh', sdk.createFactory().createMiddleware(async (context, next) => {
        const authorization = context.req.header('Authorization');
        const token = authorization?.startsWith('Bearer ')
            ? authorization.slice('Bearer '.length).trim()
            : undefined;
        if (!token) return context.json({ error: 'Refresh token required' }, 401);
        try {
            const payload = await sdk.authTools.jwt.verifyRefresh(token);
            if (!store.getState().users[payload.sub]) {
                return context.json({ error: 'Unauthorized' }, 401);
            }
            context.set('userId', payload.sub);
            return next();
        } catch (error) {
            if (!(error instanceof Error)) throw error;
            return context.json({ error: 'Invalid refresh token' }, 401);
        }
    }),
        async context => {
            const userId = context.get('userId');
            const accessToken = await sdk.authTools.jwt.sign({ sub: userId });
            return context.json({ accessToken });
        })
const webapp = sdk.createFactory().createApp()
    .post('/codex/config_toml', auth.cookieMiddleware, zValidator('json', z.object({ type: z.enum(['sse', 'ws']) }).strict()),
        ctx => {
            const { type } = ctx.req.valid('json');
            const cookieTool = sdk.authTools.cookie(ctx);
            const refreshToken = cookieTool.getRefresh();
            if (!refreshToken) return ctx.json({ error: 'Codex refresh token required' }, 401);
            const honoOrigin = new URL(ctx.req.url).origin;
            const authUrl = new URL('/llm/token/refresh', honoOrigin).toString();
            const baseUrl = type === 'ws'
                ? new URL('/llm/ws/v1/responses', honoOrigin).toString()
                : new URL('/llm/sse/v1/responses', honoOrigin).toString();
            const authScript = `(async()=>{const r=await fetch(${JSON.stringify(authUrl)},{method:"POST",headers:{authorization:${JSON.stringify(`Bearer ${refreshToken}`)}}});if(!r.ok)throw new Error("Codex authentication failed: "+r.status);const d=await r.json();if(typeof d.accessToken!=="string")throw new Error("Hono did not return an access token");process.stdout.write(d.accessToken)})().catch(e=>{console.error(e);process.exitCode=1})`;
            const config = [
                'model = "auto"',
                'model_provider = "chatgpt-web"',
                '',
                '[model_providers.chatgpt-web]',
                'name = "ChatGPT Web"',
                `base_url = "${baseUrl}"`,
                'wire_api = "responses"',
                `supports_websockets = ${type === 'ws'}`,
                '',
                '[model_providers.chatgpt-web.auth]',
                'command = "node"',
                `args = ["-e", ${JSON.stringify(authScript)}]`,
                'timeout_ms = 15000',
                'refresh_interval_ms = 300000',
            ].join('\n');

            ctx.header('Content-Type', 'application/toml; charset=UTF-8');
            ctx.header('Content-Disposition', 'attachment; filename="config.toml"');
            return ctx.body(config);
        }
    )
const app = base.route("/", codexapp).route("/", webapp)
export default { app, injectWebSocket }
