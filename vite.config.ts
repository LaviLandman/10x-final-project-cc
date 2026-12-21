import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The page sends every /api request to its own address (localhost); Vite forwards it to the
// API server, which listens on 127.0.0.1 only (specs/stage-2.md section 4.8). No host setting:
// Vite itself stays on localhost.
const apiProxy = {
  '/api': { target: 'http://127.0.0.1:3001', changeOrigin: false },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
});
