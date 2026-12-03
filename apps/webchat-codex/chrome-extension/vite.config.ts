import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { crx, defineManifest } from '@crxjs/vite-plugin';
import { defineConfig } from 'vite';
import Peerjs from 'ubuntu-lib/peerjs/index';
import Ports from 'ubuntu-lib/ports/index';
import pkg from "./package.json"
const require = createRequire(import.meta.url);
const chatgptMatches = ['https://chatgpt.com/*', 'https://*.chatgpt.com/*'];
const devPort = 10007;

export default defineConfig({
    server: { port: devPort },
    plugins: [
        {
            name: 'extends-icons',
            configResolved(viteConfig) {
                if (viteConfig.command !== 'serve') return;
                const publicIcons = new URL('./public/icons/', import.meta.url);
                mkdirSync(publicIcons, { recursive: true });
                for (const size of [24, 128]) writeFileSync(
                    new URL(`${size}.png`, publicIcons),
                    readFileSync(require.resolve(`extends-icons/png/${size}.png`)),
                );
            },
            generateBundle() {
                for (const size of [24, 128]) this.emitFile({
                    type: 'asset',
                    fileName: `icons/${size}.png`,
                    source: readFileSync(require.resolve(`extends-icons/png/${size}.png`)),
                });
            },
        },
        new Peerjs().vitePlugin(devPort),
        new Ports(devPort).writeFilePlugin({}),
        crx({
            manifest: defineManifest({
                manifest_version: 3,
                name: pkg.name,
                version: '0.1.0',
                description: '把已登录的 ChatGPT 页面提供为 Responses 协议浏览器端点。',
                icons: {
                    24: 'icons/24.png',
                    128: 'icons/128.png',
                },
                action: {
                    default_icon: {
                        24: 'icons/24.png',
                        128: 'icons/128.png',
                    },
                },
                permissions: ['debugger'],
                host_permissions: chatgptMatches,
                content_scripts: [{
                    matches: chatgptMatches,
                    js: ['src/page/chatgpt.com/index.ts'],
                    run_at: 'document_start',
                    world: 'MAIN',
                }],
            }),
        })],
});
