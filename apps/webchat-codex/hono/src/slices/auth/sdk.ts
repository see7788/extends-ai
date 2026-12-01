import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { sign, verify } from 'hono/jwt';
import type { Context as ContextBase } from 'hono';
import { z } from 'zod';
import { createFactory } from 'hono/factory';
import info from '../../store/zod';
const jwtSubjectZod = z.object({ sub: z.number().int().positive() });
const jwtZod = jwtSubjectZod.extend({
    iat: z.number().int().nonnegative(),
    exp: z.number().int().positive(),
}).strict();
const refreshJwtZod = jwtZod.extend({ kind: z.literal('refresh') }).strict();
export type Variables = { userId: z.infer<typeof info>['id']; peerId: string | undefined };
class AuthTools {
    private readonly secret = 'extends-ai-user-login-secret';
    private readonly loginKey = 'userlogin';
    private readonly refreshKey = 'userrefresh';
    private readonly accessTtl = 60 * 60 * 24 * 7;
    private readonly refreshTtl = 60 * 60 * 24 * 400;
    public readonly jwt = {
        verify: async (token: string) => jwtZod.parse(await verify(token, this.secret, 'HS256')),
        verifyRefresh: async (token: string) => refreshJwtZod.parse(await verify(token, this.secret, 'HS256')),
        sign: ({ sub }: z.infer<typeof jwtSubjectZod>) => sign({ sub, iat: this.now(), exp: this.now() + this.accessTtl }, this.secret, 'HS256'),
        signRefresh: ({ sub }: z.infer<typeof jwtSubjectZod>) => sign({ sub, kind: 'refresh', iat: this.now(), exp: this.now() + this.refreshTtl }, this.secret, 'HS256'),
    };
    public cookie(c: ContextBase<{ Variables: Variables }>) {
        return {
            getLogin: () => getCookie(c, this.loginKey),
            getRefresh: () => getCookie(c, this.refreshKey),
            setSession: (access: string, refresh: string) => {
                setCookie(c, this.loginKey, access, this.options(this.accessTtl));
                setCookie(c, this.refreshKey, refresh, this.options(this.refreshTtl));
            },
            clearSession: () => {
                deleteCookie(c, this.loginKey, { path: '/' });
                deleteCookie(c, this.refreshKey, { path: '/' });
            },
        };
    }
    private now() { return Math.floor(Date.now() / 1000); }
    private options(maxAge: number) { return { httpOnly: true, sameSite: 'Lax' as const, maxAge, path: '/' }; }
}
export default { createFactory: createFactory<{ Variables: Variables }>, authTools: new AuthTools() };
