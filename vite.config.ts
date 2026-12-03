import { defineConfig } from 'vite';

export default defineConfig({
  root: 'web',
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
  preview: { port: 4173, strictPort: true },
  build: { outDir: '../dist/web', emptyOutDir: true },
});
