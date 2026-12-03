import { verify, sign } from 'hono/jwt';
import { z } from 'zod';
import { Context, Next } from "hono"
import { createFactory } from 'hono/factory';
import type { Variables as AuthVariables } from '../auth/userIdTool';

export type Variables = AuthVariables & { peerId: string };

class AuthTools {
    factory = createFactory<{ Variables: Variables }>()
    private token(ctx: Context<{ Variables: Variables }>) {
        return {
            make() {
                return ""
            },
            use() {
                return ctx.req
                    .header('Authorization')
                    ?.match(/^Bearer\s+(.+)$/i)?.[1];
            }
        }
    }
    get responses() {
        return this.factory
    }
    get refresh() {
        return this.factory
    }
}

export default new AuthTools()