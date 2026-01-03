import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        // allow websockets and keep path as-is
        ws: true,
      },
      // Proxy R2 assets to bypass CORS in dev
      '/r2': {
        target: 'https://pub-899d2a26777749e09d0cc4628befdc61.r2.dev',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/r2/, ''),
      },
    },
  },
});
