import { z } from 'zod';

const useInfo = z.object({
    id: z.number(),
    admin: z.string(),
    password: z.string(),
    codex: z.object({
        peerId: z.string(),
    }).optional(),
    llm: z.object({
        chrome: z.object({
            pid: z.number(),
            debugPort: z.number().optional(),
        }),
        chrome_extension: z.object({
            pid: z.number(),
            debugPort: z.number().optional(),
            tabs: z.record(
                z.string(), //peerid
                z.object({
                    peerId: z.string(),
                    origin: z.enum(['chatgpt.com', 'gemini.google.com']),
                })),
        }),
        kasmvnc: z.record(z.enum(['pid', 'port', 'debugPort']), z.number()).optional(),
    }).optional(),
}).strict();

export default useInfo;