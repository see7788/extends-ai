import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import honoReact2 from 'hono-vite-config/plugin2';
import Peerjs from 'ubuntu-lib/peerjs/index';
import Ports from 'ubuntu-lib/ports/index';
import { chromedistPlugin } from './src/chromedist-plugin';

const devPort = 10000;

export default defineConfig({
  plugins: [
    chromedistPlugin(),
    react(),
    new Peerjs().vitePlugin(devPort),
    new Ports(devPort).writeFilePlugin({}),
    honoReact2({
      hono: {
        external: [],
        path: './src/index.ts',
        port: devPort,
      },
      renderer: {
        paths: ['../honoweb/src/index.tsx'],
      },
    }),
  ],
});

