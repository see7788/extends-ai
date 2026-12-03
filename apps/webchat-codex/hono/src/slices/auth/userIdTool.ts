import { sign, verify } from 'hono/jwt';
import type { Context } from 'hono';
import { z } from 'zod';
import { createFactory } from 'hono/factory';
import info from '../../store/zod';
import store from '../../store';

export type Variables = { userId: z.infer<typeof info>['id'] };

type AuthContext = Context<{ Variables: Variables }>;

class AuthTools {
    factory = createFactory<{ Variables: Variables }>();

    private secret = 'extends-ai-user-login-secret';
    private accessTtl = 60 * 60 * 24 * 7;
    private refreshTtl = 60 * 60 * 24 * 400;
    private accessJwtZod = z.object({
        sub: z.number().int().positive(),
        iat: z.number().int().nonnegative(),
        exp: z.number().int().positive(),
    }).strict();
    private refreshJwtZod = this.accessJwtZod.extend({
        kind: z.literal('refresh'),
    }).strict();

    async userIdTool(c: AuthContext, userId: number) {
        const now = Math.floor(Date.now() / 1000);
        const accessToken = await sign({
            sub: userId,
            iat: now,
            exp: now + this.accessTtl,
        }, this.secret, 'HS256');

        let refreshToken = c.req.header('X-Refresh-Token');
        if (refreshToken) {
            try {
                const payload = this.refreshJwtZod.parse(
                    await verify(refreshToken, this.secret, 'HS256')
                );
                if (payload.sub !== userId) refreshToken = undefined;
            } catch (error) {
                if (!(error instanceof Error)) throw error;
                refreshToken = undefined;
            }
        }

        refreshToken ??= await sign({
            sub: userId,
            kind: 'refresh',
            iat: now,
            exp: now + this.refreshTtl,
        }, this.secret, 'HS256');

        c.header('Authorization', `Bearer ${accessToken}`);
        c.header('X-Refresh-Token', refreshToken);
        return c.json({ authenticated: true });
    }

    logout(c: AuthContext) {
        return c.body(null, 204);
    }

    useIdMiddleware = this.factory.createMiddleware(async (c, next) => {
        const isRefresh = c.req.path.endsWith('/auth/refresh');
        const token = isRefresh
            ? c.req.header('X-Refresh-Token')
            : c.req.header('Authorization')?.replace(/^Bearer\s+/i, '');
        if (!token) return c.json({ error: 'Unauthorized' }, 401);

        try {
            const payload = (isRefresh ? this.refreshJwtZod : this.accessJwtZod).parse(
                await verify(token, this.secret, 'HS256')
            );
            if (!store.getState().users[payload.sub]) {
                return c.json({ error: 'Unauthorized' }, 401);
            }
            c.set('userId', payload.sub);
            return next();
        } catch (error) {
            if (!(error instanceof Error)) throw error;
            return c.json({ error: 'Unauthorized' }, 401);
        }
    });
}

export default new AuthTools();
