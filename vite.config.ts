import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.TURSO_DB_URL': JSON.stringify(env.TURSO_DB_URL),
        'process.env.TURSO_DB_AUTH_TOKEN': JSON.stringify(env.TURSO_DB_AUTH_TOKEN)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      server: {
        proxy: {
          '/.netlify/functions': {
            target: 'http://localhost:3001',
            changeOrigin: true
          }
        }
      }
    };
});
