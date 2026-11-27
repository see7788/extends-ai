import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import honoReact2 from 'hono-vite-config/plugin';

export default defineConfig({
  plugins: [
    react(),
    honoReact2({
      hono: {
        external: [],
        path: './src/index.ts',
        port: [8787, 8788],
      },
      renderer: {
        paths: ['../honoweb/src/index.tsx'],
      },
    }),
  ],
});
