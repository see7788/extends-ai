import { createStore } from 'zustand/vanilla';
import { z } from 'zod';
import { immer } from 'zustand/middleware/immer';
import type { } from 'zustand/middleware/persist';
import cwdPersist from 'zustand-lib/cwdPersist';
import info from "./zod"
type info = z.infer<typeof info>
export default createStore<{ users: Record<info["id"], info> }>()(
    cwdPersist({
        initializer: immer(() => ({
            users: {},
        })),
    }),
)