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
    rollupOptions: {
      output: {
        // three.js ya llega con tree-shaking (solo lo que usa la escena del media kit), pero el
        // WebGLRenderer y sus shaders pesan ~530 kB en un solo chunk. Se separa en el núcleo
        // (three.core) y el renderer (three.module): se descargan en paralelo, quedan en caché
        // aparte del código de la escena y ninguno pasa el límite de 500 kB.
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core')) return 'three-core'
          if (id.includes('/node_modules/three/')) return 'three-renderer'
        },
      },
    },
  },
})
