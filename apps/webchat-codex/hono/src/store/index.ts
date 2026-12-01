import { createStore } from 'zustand/vanilla';
import { z } from 'zod';
import type { } from 'zustand/middleware/persist';
import cwdPersist from 'zustand-lib/cwdPersist';
import info from "./zod"
type info = z.infer<typeof info>
export default createStore<{ users: Record<info["id"], info> }>()(
    cwdPersist({
        initializer: () => ({
            users: {},
        }),
    }),
)