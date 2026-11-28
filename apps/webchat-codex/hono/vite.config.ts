import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import honoReact2 from 'hono-vite-config/plugin2';

export default defineConfig({
  plugins: [
    react(),
    honoReact2({
      hono: {
        external: [],
        path: './src/index.ts',
        port: 10000,
      },
      renderer: {
        paths: ['../honoweb/src/index.tsx'],
      },
    }),
  ],
});
