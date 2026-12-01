import { zValidator } from '@hono/zod-validator';
import info from '../../store/zod';
import store from '../../store';
import sdk from './sdk';

const loginPath = '/webchat-codex-honoweb/auth';

const cookieMiddleware = sdk.createFactory().createMiddleware(async (c, next) => {
    const users = store.getState().users;
    const cookieTool = sdk.authTools.cookie(c)
    const jwtTool = sdk.authTools.jwt
    const access = cookieTool.getLogin();
    if (access) {
        try {
            const payload = await jwtTool.verify(access);
            if (users[payload.sub]) {
                c.set('userId', payload.sub);
                return next();
            }
        } catch (error) {
            if (!(error instanceof Error)) throw error;
        }
    }

    const refresh = cookieTool.getRefresh();
    if (refresh) {
        try {
            const payload = await jwtTool.verifyRefresh(refresh);
            if (users[payload.sub]) {
                const newAccess = await jwtTool.sign({ sub: payload.sub });
                cookieTool.setSession(newAccess, refresh);
                c.set('userId', payload.sub);
                return next();
            }
        } catch (error) {
            if (!(error instanceof Error)) throw error;
        }
    }

    cookieTool.clearSession();
    if (c.req.method === 'GET' && c.req.header('Accept')?.includes('text/html') === true) {
        const parsed = new URL(c.req.url);
        const target = `${parsed.pathname}${parsed.search}`;
        return c.redirect(`${loginPath}?returnTo=${encodeURIComponent(target)}`);
    }
    return c.json({ error: 'Unauthorized', loginUrl: loginPath }, 401);
});

const app = sdk.createFactory().createApp()
    .post('/register', zValidator('json', info.pick({ admin: true, password: true })), async c => {
        const cookieTool = sdk.authTools.cookie(c)
        const jwtTool = sdk.authTools.jwt
        const { admin, password } = c.req.valid('json');
        const state = store.getState();
        if (Object.values(state.users).some(user => user.admin === admin)) {
            return c.json({ error: 'Account already exists' }, 409);
        }

        const id = Object.values(state.users).reduce((max, user) => Math.max(max, user.id), 0) + 1;
        store.setState(current => ({
            users: {
                ...current.users,
                [id]: { id, admin, password },
            },
        }));
        const accessToken = await jwtTool.sign({ sub: id });
        const refreshToken = await jwtTool.signRefresh({ sub: id });
        cookieTool.setSession(accessToken, refreshToken);
        return c.json({ ok: true, userId: id }, 201);
    })
    .post('/login', zValidator('json', info.pick({ admin: true, password: true })), async c => {
        const cookieTool = sdk.authTools.cookie(c)
        const jwtTool = sdk.authTools.jwt
        const { admin, password } = c.req.valid('json');
        const user = Object.values(store.getState().users).find(entry => entry.admin === admin && entry.password === password);
        if (!user) return c.json({ error: 'Invalid credentials' }, 401);

        const accessToken = await jwtTool.sign({ sub: user.id });
        const refreshToken = await jwtTool.signRefresh({ sub: user.id });
        cookieTool.setSession(accessToken, refreshToken);
        return c.json({ ok: true, userId: user.id });
    })
    .post('/logout', c => {
        const cookieTool = sdk.authTools.cookie(c)
        cookieTool.clearSession();
        return c.json({ ok: true });
    });

export default { cookieMiddleware, app };
