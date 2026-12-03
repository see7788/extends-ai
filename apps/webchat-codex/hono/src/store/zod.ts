import { z } from 'zod';

const userInfo = z.object({
    id: z.number(),
    admin: z.string(),
    password: z.string(),
    codex: z.object({
        peerId: z.string(),
        origin: z.enum(['chatgpt.com', 'gemini.google.com']),
    }).optional(),
    llm: z.object({
        chromePid: z.number(),
        chrome_extension: z.enum(['chrome-extension', 'chrome-extension-chatgpt']),
        kasmvnc: z.record(z.enum(['pid', 'port', 'debugPort']), z.number()).optional(),
    }).optional()
}).strict();

export default userInfo;