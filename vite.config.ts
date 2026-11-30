import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue({
    // <selectedcontent> es parte del <select> personalizable nativo (appearance: base-select).
    template: { compilerOptions: { isCustomElement: (tag) => tag === 'selectedcontent' } },
  })],
  server: {
    port: 5173,
    // Sin strictPort: si 5173 esta ocupado, Vite prueba 5174, 5175, etc.
    strictPort: false,
    // Hosts servidos a través del túnel cloudflared.
    allowedHosts: [
      'dev-project-front.bakano.ec',
      '.trycloudflare.com',
      'testing-storybrand-frontend.bakano.ec',
    ],
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/index.scss" as *;`,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'esnext',
  },
})
