import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fichasEnVite from './servidor/vite-fichas.js';

// Las variables VITE_* se leen del .env de la raíz del proyecto (el mismo de la API y el panel).
export default defineConfig(({ mode }) => {
  const envDir = fileURLToPath(new URL('..', import.meta.url));
  const env = { VITE_API_URL: 'http://localhost:3000', ...loadEnv(mode, envDir, ['VITE_', 'IMAGENES_BASE_URL']) };
  return {
    plugins: [react(), fichasEnVite(env)],
    envDir,
    server: { port: 5174, strictPort: true },
    preview: { port: 5174, strictPort: true },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/preparar.js',
      css: false,
    },
  };
});
