
import { createNodeWebSocket } from '@hono/node-ws';
import  { Hono } from 'hono';
import type { Context } from 'hono';
import auth from "../auth"
import store from '../../store';
import { createFactory } from 'hono/factory';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import type { ResponseCreateParamsStreaming, ResponseStreamEvent, ResponseErrorEvent } from 'openai/resources/responses/responses';
import peerjs from "./peer"
import userInfo from "../../store/zod"
import { responseRequestValidator_zod, responseStreamEvent_zod } from "./zod"
import jwt,{type Variables} from "./peerIdTool"
// import { hc } from 'hono/client';
const llm = jwt.factory.createApp()
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app: llm });
const app = llm.basePath("/llm")
    //codex api
    .get('/v1/responses', jwt.factory.createMiddleware(async (context, next) => {
        const token = context.req
            .header('Authorization')
            ?.match(/^Bearer\s+(.+)$/i)?.[1];
        if (!token) {
            return context.json({ error: 'Unauthorized' }, 401);
        }
        try {
            const payload = await sdk.authTools.jwt.verify(token);
            if (!store.getState().users[payload.sub]) {
                return context.json({ error: 'Unauthorized' }, 401);
            }
            const peerId = store.getState().users[payload.sub]?.codex?.peerId;
            if (!peerId) {
                return context.json({ error: 'Unauthorized' }, 401);
            }
            context.set('userId', payload.sub);
            context.set("peerId", peerId)
            return next();
        } catch {
            return context.json({ error: 'Unauthorized' }, 401);
        }
    }),
        upgradeWebSocket((context: Context<{ Variables: Variables }>) => {
            let wsError: (data: Pick<ResponseErrorEvent, 'code' | 'message' | 'param'> & { status?: number }) => void = () => { };
            const peerId = context.get("peerId")
            const dataConnection = peerjs.connect(peerId);
            return {
                onOpen(event, socket) {
                    wsError = data => {
                        const status = data.status ?? 400;
                        socket.send(JSON.stringify({
                            type: 'error',
                            status,
                            error: {
                                type: status >= 500 ? 'server_error' : 'invalid_request_error',
                                code: data.code,
                                message: data.message,
                                param: data.param,
                            },
                        }));
                    };
                    dataConnection.on("data", data => {
                        const result = responseStreamEvent_zod.safeParse(data);
                        if (!result.success) {
                            return wsError({ code: 'invalid_peer_event', message: result.error.message, param: null, status: 502 });
                        }
                        const obj: ResponseStreamEvent = result.data
                        socket.send(JSON.stringify(obj))
                    })
                    dataConnection.on("error", error => {
                        wsError({ code: 'peer_error', message: error.message, param: null, status: 503 });
                    })
                    dataConnection.on("close", () => {
                        wsError({ code: 'peer_closed', message: 'LLM peer connection closed', param: null, status: 503 });
                    })
                },
                onMessage(event, socket) {
                    try {
                        const c = JSON.parse(event.data as any)
                        const result = responseRequestValidator_zod.safeParse(c);
                        if (!result.success) {
                            wsError({ code: 'invalid_request', message: result.error.message, param: result.error.issues[0]?.path.join('.') || null });
                            return;
                        }
                        const obj: ResponseCreateParamsStreaming = result.data
                        dataConnection.send(obj)
                    } catch (error) {
                        wsError({ code: 'invalid_json', message: error instanceof Error ? error.message : String(error), param: null });
                    }
                },
                onClose(event, socket) {
                    dataConnection.close()
                },
                onError(event, socket) {
                    wsError({ code: 'websocket_error', message: 'WebSocket error', param: null, status: 500 });
                }
            };
        }))
    //
    .post('/token/refresh', zValidator('json', z.string().min(1)), jwt.factory.createMiddleware(async (context, next) => {
        const token = context.req
            .header('Authorization')
            ?.match(/^Bearer\s+(.+)$/i)?.[1];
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
            context.req.valid('json');
            const accessToken = await sdk.authTools.jwt.sign({ sub: userId });
            return context.json({ accessToken });
        })
    //下载配置
    .get('/config_toml', auth.cookieMiddleware, zValidator('query', userInfo.shape.codex.unwrap().pick({ peerId: true })),
        ctx => {
            const { peerId } = ctx.req.valid('query');
            const cookieTool = sdk.authTools.cookie(ctx);
            const refreshToken = cookieTool.getRefresh();
            if (!refreshToken) return ctx.json({ error: 'Codex refresh token required' }, 401);
            const honoOrigin = new URL(ctx.req.url).origin;
            const authUrl = new URL('/llm/token/refresh', honoOrigin).toString();
            const baseUrl = new URL('/llm/v1/responses', honoOrigin).toString();
            const authScript = `(async()=>{const r=await fetch(${JSON.stringify(authUrl)},{method:"POST",headers:{authorization:${JSON.stringify(`Bearer ${refreshToken}`)},"content-type":"application/json"},body:${JSON.stringify(JSON.stringify(peerId))}});if(!r.ok)throw new Error("Codex authentication failed: "+r.status);const d=await r.json();if(typeof d.accessToken!=="string")throw new Error("Hono did not return an access token");process.stdout.write(d.accessToken)})().catch(e=>{console.error(e);process.exitCode=1})`;
            const config = [
                'model = "auto"',
                'model_provider = "chatgpt-web"',
                '',
                '[model_providers.chatgpt-web]',
                'name = "ChatGPT Web"',
                `base_url = "${baseUrl}"`,
                'wire_api = "responses"',
                'supports_websockets = true',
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
export default { app, injectWebSocket }
