export type ChatGptRuntime = {
    request(path: string, init?: {
        method?: string;
        headers?: Record<string, string>;
        body?: string;
    }): Promise<{
        status: number;
        headers: Record<string, string>;
        body: string;
    }>;
    stream(path: string, init?: {
        method?: string;
        headers?: Record<string, string>;
        body?: string;
    }): Promise<{
        status: number;
        headers: Record<string, string>;
        body: ReadableStream<string>;
    }>;
};

type RuntimeBridge = <T>(factory: (runtime: ChatGptRuntime) => T) => T;
type RuntimeWindow = Window & { runtime?: Record<string, RuntimeBridge> };

const extensionId = 'hehggadaopoacecdllhhajmbjkdcmajg';

export default function bindWindow<T>(factory: (runtime: ChatGptRuntime) => T): T {
    const bridge = (window as RuntimeWindow).runtime?.[extensionId];
    if (!bridge) throw new Error('ChatGPT extension runtime bridge is unavailable');
    return bridge(factory);
}
