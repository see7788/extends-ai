import { immer } from 'zustand/middleware/immer';
import { createStore } from 'zustand/vanilla';
import cwdPersist from 'zustand-lib/cwdPersist';
export default createStore<{
  users: Record<string, {
    id: number;
    admin: string;
    password: string;
    login?: boolean;
    steps: number;
    chrome: {
      id: string;
      state: 'starting' | 'ready' | 'stopping' | 'stopped' | 'failed';
      display: string;
      extension: {
        id: string;
        state: 'starting' | 'ready' | 'stopping' | 'stopped' | 'failed';
        login?: boolean;
      };
    };
    kasmvnc?: {
      id: string;
      state: 'starting' | 'ready' | 'stopping' | 'stopped' | 'failed';
    };
    send: Record<'codexSse' | 'codexSocket' | 'webSocket' | 'extensionSocket', (stringify: string) => void>;
  }>;
  admin: {

  }
}>()(cwdPersist({
  initializer: immer(() => ({
    users: {},
    admin: {}
  })),
}));
