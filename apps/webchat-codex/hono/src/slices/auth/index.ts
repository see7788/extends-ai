import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { sign, verify } from 'hono/jwt';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { createFactory } from 'hono/factory';
import store from '../../store';

const factory = createFactory<{ Variables: { userId: string; jwt: string } }>();
const jwtSecret = 'extends-ai-user-login-secret';
const loginKey = 'userlogin';
const refreshKey = 'userrefresh';
const jwtStringZod = z.string().min(1);
const jwtZod = z.object({ sub: z.string().min(1), kind: z.never().optional() });
const refreshJwtZod = jwtZod.extend({ kind: z.literal('refresh') });
const verifyJwt = async (jwt: z.infer<typeof jwtStringZod>) => jwtZod.parse(await verify(jwt, jwtSecret, 'HS256'));
const verifyRefreshJwt = async (jwt: z.infer<typeof jwtStringZod>) => refreshJwtZod.parse(await verify(jwt, jwtSecret, 'HS256'));
const signJwt = ({ sub }: z.infer<typeof jwtZod>) => sign({ sub, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }, jwtSecret, 'HS256');
const signRefreshJwt = ({ sub }: z.infer<typeof jwtZod>) => sign({ sub, kind: 'refresh', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 400 }, jwtSecret, 'HS256');
const middleware = factory.createMiddleware(async (c, next) => {
    const jwt = getCookie(c, loginKey);
    if (jwt) {
        let verified = false;
        try {
            const payload = await verifyJwt(jwt);
            verified = true;
            c.set('userId', payload.sub);
            c.set('jwt', jwt);
            return next();
        } catch (error) {
            if (verified) throw error;
            deleteCookie(c, loginKey, { path: '/' });
        }
    }
    const refreshJwt = getCookie(c, refreshKey);
    if (refreshJwt) {
        let verified = false;
        try {
            const payload = await verifyRefreshJwt(refreshJwt);
            verified = true;
            const newJwt = await signJwt({ sub: payload.sub });
            setCookie(c, loginKey, newJwt, { httpOnly: true, sameSite: 'Lax', maxAge: 60 * 60 * 24 * 7, path: '/' });
            c.set('userId', payload.sub);
            c.set('jwt', newJwt);
            return next();
        } catch (error) {
            if (verified) throw error;
            deleteCookie(c, refreshKey, { path: '/' });
        }
    }
    const now = new Date();
    const today = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    if (c.req.query('userlogin') === today) {
        const newJwt = await signJwt({ sub: today });
        const newRefreshJwt = await sign({ sub: today, kind: 'refresh', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 400 }, jwtSecret, 'HS256');
        setCookie(c, loginKey, newJwt, { httpOnly: true, sameSite: 'Lax', maxAge: 60 * 60 * 24 * 7, path: '/' });
        setCookie(c, refreshKey, newRefreshJwt, { httpOnly: true, sameSite: 'Lax', maxAge: 60 * 60 * 24 * 400, path: '/' });
        c.set('userId', today);
        c.set('jwt', newJwt);
        return next();
    }
    return c.html(`<!doctype html><meta charset="utf-8"><script>
const value=prompt("请输入口令")
if (value === null) history.back()
else { const url=new URL(location.href); url.searchParams.set("userlogin", value); location.replace(url) }
</script>`);
});

const app = factory.createApp()
    .post('/register', zValidator('json', z.object({
        admin: z.string().min(1),
        password: z.string().min(1),
    }).strict()), async c => {
        const { admin, password } = c.req.valid('json');
        const state = store.getState();
        if (Object.values(state.users).some((user) => user.admin === admin)) {
            return c.json({ error: 'Account already exists' }, 409);
        }

        const id = Object.values(state.users)
            .reduce((max, user) => Math.max(max, user.id), 0) + 1;
        const userId = String(id);
        store.setState((current) => {
            current.users[userId] = {
                id,
                admin,
                password,
                chrome: {
                    pid: 0,
                    codex: {},
                    extension: {
                        login: [],
                    },
                },
            };
        });

        return c.json({ userId }, 201);
    })
    .post('/login', zValidator('json', z.object({
        admin: z.string().min(1),
        password: z.string().min(1),
    }).strict()), async c => {
        const { admin, password } = c.req.valid('json');
        const entry = Object.entries(store.getState().users)
            .find(([, user]) => user.admin === admin && user.password === password);
        if (!entry) return c.json({ error: 'Invalid credentials' }, 401);

        const [userId] = entry;
        const accessToken = await signJwt({ sub: userId });
        const refreshToken = await signRefreshJwt({ sub: userId });
        setCookie(c, 'userlogin', accessToken, { httpOnly: true, sameSite: 'Lax', maxAge: 60 * 60 * 24 * 7, path: '/' });
        setCookie(c, 'userrefresh', refreshToken, { httpOnly: true, sameSite: 'Lax', maxAge: 60 * 60 * 24 * 400, path: '/' });
        return c.json({ userId });
    })
    .post('/refreshJwt', async c => {
        const refreshToken = getCookie(c, 'userrefresh');
        if (!refreshToken) return c.json({ error: 'Refresh token required' }, 401);
        try {
            const payload = await verifyRefreshJwt(refreshToken);
            const accessToken = await signJwt({ sub: payload.sub });
            setCookie(c, 'userlogin', accessToken, { httpOnly: true, sameSite: 'Lax', maxAge: 60 * 60 * 24 * 7, path: '/' });
            return c.json({ userId: payload.sub });
        } catch {
            deleteCookie(c, 'userrefresh', { path: '/' });
            deleteCookie(c, 'userlogin', { path: '/' });
            return c.json({ error: 'Invalid refresh token' }, 401);
        }
    })
    .post('/logout', c => {
        deleteCookie(c, 'userlogin', { path: '/' });
        deleteCookie(c, 'userrefresh', { path: '/' });
        return c.json({ ok: true });
    });

export default { factory, middleware, app, verifyJwt };
