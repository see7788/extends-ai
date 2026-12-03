import { cors } from 'hono/cors';
import { zValidator } from '@hono/zod-validator';
import info from '../../store/zod';
import store from '../../store';
import sdk from './userIdTool';

const app = sdk.factory.createApp().basePath('auth')
    .use('*', cors({
        origin: '*',
        allowHeaders: ['Authorization', 'Content-Type', 'X-Refresh-Token'],
        exposeHeaders: ['Authorization', 'X-Refresh-Token'],
        allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    }))
    .post('/register', zValidator('json', info.pick({ admin: true, password: true })), async c => {
        const { admin, password } = c.req.valid('json');
        const state = store.getState();
        if (Object.values(state.users).some(user => user.admin === admin)) {
            return c.json({ error: 'Account already exists' }, 409);
        }

        const id = Object.values(state.users).reduce((max, user) => Math.max(max, user.id), 0) + 1;
        store.setState(state => {
            state.users[id] = { id, admin, password };
        });
        return sdk.userIdTool(c, id);
    })
    .post('/login', zValidator('json', info.pick({ admin: true, password: true })), async c => {
        const { admin, password } = c.req.valid('json');
        const user = Object.values(store.getState().users).find(entry => entry.admin === admin && entry.password === password);
        if (!user) return c.json({ error: 'Invalid credentials' }, 401);

        return sdk.userIdTool(c, user.id);
    })
    .post('/refresh', sdk.useIdMiddleware, c => sdk.userIdTool(c, c.get('userId')))
    .post('/logout', c => sdk.logout(c));

export default app