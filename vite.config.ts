import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Minimal typing so the config doesn't need @types/node.
declare const process: { env: Record<string, string | undefined>; cwd(): string };

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  let base = env.VITE_BASE || '/';
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  const siteUrl = (env.SITE_URL || '').replace(/\/$/, '');

  return {
    base,
    plugins: [react()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    build: {
      target: ['es2020', 'safari14'],
      cssTarget: ['safari14'],
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
          },
        },
      },
    },
    server: { port: 5173, host: true },
    preview: { port: 4173, host: true },
  };
});
