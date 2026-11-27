import { createNodeWebSocket } from '@hono/node-ws';
import { Hono } from 'hono';
import hono from './declare/hono';
import store from './store.ts';
import users from './slices/users/index.ts';
import createSiwcLocalRoutes from './slices/siwc/local/index.ts';

const app = new Hono<{
    Variables: Record<'userId' | 'jwt', string>;
}>();

const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });

app.get('/health', (context) => context.json({ ok: true }));

app.route('/v1', createSiwcLocalRoutes(upgradeWebSocket));

app.use('/webSocket', users.middleware);
app.get(
    '/webSocket',
    upgradeWebSocket((context) => {
        const userId = context.get('userId');
        let sendWebSocket: (stringify: string) => void = () => undefined;
        return {
            onOpen(_event, socket) {
                const user = store.getState().users[userId];
                if (user !== undefined) {
                    sendWebSocket = (stringify) => {
                        if (socket.readyState === 1) socket.send(stringify);
                    };
                    store.setState((state) => {
                        const currentUser = state.users[userId];
                        if (currentUser !== undefined) currentUser.send.webSocket = sendWebSocket;
                    });
                } else {
                    socket.close(1008, 'user_not_found');
                }
            },
            onClose() {
                store.setState((state) => {
                    const user = state.users[userId];
                    if (user !== undefined && user.send.webSocket === sendWebSocket) {
                        user.send.webSocket = () => undefined;
                    }
                });
            },
        };
    }),
);

app.use('/extensionSocket', users.middleware);
app.get(
    '/extensionSocket',
    upgradeWebSocket((context) => {
        const userId = context.get('userId');
        let sendExtensionSocket: (stringify: string) => void = () => undefined;
        return {
            onOpen(_event, socket) {
                sendExtensionSocket = (stringify) => {
                    if (socket.readyState === 1) socket.send(stringify);
                };
                const user = store.getState().users[userId];
                if (user !== undefined) {
                    store.setState((state) => {
                        const currentUser = state.users[userId];
                        if (currentUser !== undefined) currentUser.send.extensionSocket = sendExtensionSocket;
                    });
                } else {
                    socket.send(JSON.stringify({ type: 'error', code: 'user_not_found', message: '用户不存在' }));
                    socket.close(1008, 'user_not_found');
                }
            },
            onClose() {
                store.setState((state) => {
                    const user = state.users[userId];
                    if (user !== undefined && user.send.extensionSocket === sendExtensionSocket) {
                        user.send.extensionSocket = () => undefined;
                        user.chrome.extension.state = 'stopped';
                    }
                });
            },
        };
    }),
);

const server = hono.honoServer(app);
injectWebSocket(server);

export default server;
