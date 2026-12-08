import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { obfuscation } from './build/obfuscation.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), obfuscation()],
  build: {
    modulePreload: false,
    rollupOptions: {
      output: {
        // Noms de fichiers sans indication sur leur contenu
        entryFileNames: 'assets/[hash].js',
        chunkFileNames: 'assets/[hash].js',
        assetFileNames: 'assets/[hash][extname]',
        manualChunks: (id) => (id.includes('node_modules') ? 'vendor' : undefined),
      },
    },
  },
  server: {
    proxy: {
      // En dev, réutilise le nginx du docker-compose (port 3000)
      '/api': 'http://localhost:3000',
      '/user-uploads': 'http://localhost:3000',
    },
  },
})
