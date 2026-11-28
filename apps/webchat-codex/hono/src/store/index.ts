import { immer } from 'zustand/middleware/immer';
import { createStore } from 'zustand/vanilla';
import cwdPersist from 'zustand-lib/cwdPersist';
import type { WSContext } from 'hono/ws';
export default createStore<{
  //Record<用户id,用户详情>
  users: Record<string, {
    id: number;
    admin: string;
    password: string;
    chrome?: {
      pid: number;
      debugPort?: number
      codex: {
        send?: (str: string) => Promise<void>| void//推送句柄，接收值转发extension.send
      }
      extension: {
        login: Array<"chatgpt.com" | "gemini.google.com">;
        send?: (str: string) => Promise<void>|void//推送句柄，接收值转发codex.send
        debugPort?: number
      };
      kasmvnc?: Record<"pid" | "port" | "debugPort", number>
    };
  }>;
}>()(cwdPersist({
  initializer: immer(() => ({
    users: {},
  })),
}));

