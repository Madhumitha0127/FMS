import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

declare const process: { cwd(): string };

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost';

  const proxy = {
    '/findseat-api': {
      target: proxyTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/findseat-api/, '/findseat1/findseat/api'),
    },
    '/findseat-uploads': {
      target: proxyTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/findseat-uploads/, '/findseat1/findseat/uploads'),
    },
  };

  return {
    plugins: [react()],
    server: {
      port: 5173,
      open: false,
      allowedHosts: ['.trycloudflare.com'],
      proxy,
    },
    preview: {
      port: 4173,
      allowedHosts: ['.trycloudflare.com'],
      proxy,
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            http: ['axios'],
            icons: ['lucide-react'],
            pdf: ['jspdf'],
          },
        },
      },
    },
  };
});
