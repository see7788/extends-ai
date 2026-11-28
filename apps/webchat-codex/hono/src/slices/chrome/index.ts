
import { createNodeWebSocket } from '@hono/node-ws';
import auth from "../auth"
import { streamSSE } from 'hono/streaming';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import store from '../../store';
// import { hc } from 'hono/client';
const base = auth.factory.createApp().basePath("/chrome")
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app: base });
const app = base
    .post(
        '/codex/sse/v1/responses',
        zValidator('json', z.object({
            model: z.string(),
            stream: z.boolean(),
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
        }).strict()),
        context => streamSSE(context, async (stream) => {
            const userId = context.get('userId')
            store.setState((state) => {
                state.users[userId].chrome.codex.send = async (data: string) => stream.writeSSE({ data })
            });
            const data = JSON.stringify(context.req.valid('json'))
            store.getState().users[userId].chrome.extension.send?.(data)
        }))
    .get(
        '/codex/ws/v1/responses',
        upgradeWebSocket((context) => {
            const userId = context.get('userId')
            return {
                onOpen(_event, socket) {
                    store.setState((state) => {
                        state.users[userId].chrome.codex.send = data => socket.send(data)
                    });
                },
                onMessage(event, socket) {
                    store.getState().users[userId].chrome.extension.send?.(event.data.toString())
                },
                onClose(event, socket) {
                    store.setState((state) => {
                        delete state.users[userId].chrome.codex.send
                    });
                },
            };
        })
    )
    .get(
        "/codex/v1/models",
        ctx => {
            return ctx.json({
                models: [],
            })
        }
    )
    .post(
        '/codex/config_toml',
        zValidator('json', z.object({
            type: z.enum(['sse', 'ws']),
        }).strict()),
        ctx => {
            const { type } = ctx.req.valid('json');
            const userId = ctx.get('userId');
            const authUrl = 'https://10011.pm2.13520521413.store/codex/auth/token';
            const baseUrl = type === 'ws'
                ? 'https://10011.pm2.13520521413.store/v1/responses/ws'
                : 'https://10011.pm2.13520521413.store/v1/responses/sse';
            const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwia2luZCI6ImNvZGV4LXByb3ZpZGVyIiwiZXhwIjoxNzk4MjAxOTkwfQ.VqW7AXLV8hNteFqV0Zb0xtYxky5McPE302ovI-s-2nE';
            const authScript = `(async()=>{const r=await fetch(${JSON.stringify(authUrl)},{method:"POST",headers:{"content-type":"application/json"},body:${JSON.stringify(JSON.stringify({ userId, token }))}});if(!r.ok)throw new Error("Codex authentication failed: "+r.status);const d=await r.json();if(typeof d.accessToken!=="string")throw new Error("Hono did not return an access token");process.stdout.write(d.accessToken)})().catch(e=>{console.error(e);process.exitCode=1})`;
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
                '',
                '[windows]',
                'sandbox = "elevated"',
                '',
                "[projects.'f:\\pro\\extends-ai']",
                'trust_level = "trusted"',
            ].join('\n');

            ctx.header('Content-Type', 'application/toml; charset=UTF-8');
            ctx.header('Content-Disposition', 'attachment; filename="config.toml"');
            return ctx.body(config);
        },
    )
    .get(
        '/extension/ws/v1/responses',
        upgradeWebSocket((context) => {
            const userId = context.get('userId')
            return {
                onOpen(_event, socket) {
                    store.setState((state) => {
                        state.users[userId].chrome.extension.send = data => socket.send(data)
                    });
                },
                onMessage(event, socket) {
                    store.getState().users[userId].chrome.codex.send?.(event.data.toString())
                },
                onClose() {
                    store.setState((state) => {
                        delete state.users[userId].chrome.extension.send
                    });
                },
            };
        })
    )
export default { app, injectWebSocket }
//chromeextensionSDK:是否登录、模型列表、问话、 中断问话