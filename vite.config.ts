import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { legalMeta, offerMeta } from './src/config/offerMeta'
import { scripts } from './src/config/scripts'

export default defineConfig({
  plugins: [vue({
    // <selectedcontent> es parte del <select> personalizable nativo (appearance: base-select).
    template: { compilerOptions: { isCustomElement: (tag) => tag === 'selectedcontent' } },
  }), {
    name: 'offer-pages',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') this.error('No se generó index.html')
      const template = String(index.source)
      for (const [route, { title, description }] of Object.entries({ ...offerMeta, ...legalMeta })) {
        const url = 'https://scarlettcordova.com/' + (route === 'preventa' ? '' : route)
        const page = Object.hasOwn(legalMeta, route)
          ? template
              .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
              .replace(/^[ \t]*<noscript>[\s\S]*?<\/noscript>/m, '<noscript><main><h1></h1><p>Activa JavaScript para leer el texto completo.</p></main></noscript>')
          : template
        const html = page
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/(<meta (?:property|name)="(?:og:|twitter:)title" content=")[^"]*/g, '$1' + title)
          .replace(/(<meta (?:property|name)="(?:og:|twitter:)?description" content=")[^"]*/g, '$1' + description)
          .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, '$1' + url)
          .replace(/<h1>.*?<\/h1>/, `<h1>${title}</h1><p>${description}</p>`)
          .replace('</head>', route === 'preventa'
            ? '<link rel="preload" as="image" href="/media-kit/scarlett-15.webp" fetchpriority="high"></head>'
            : '</head>')
        if (route === 'guiones') {
          const content = scripts.map(({ title, text }) => `<h2>${title}</h2><p>${text}</p>`).join('')
          this.emitFile({ type: 'asset', fileName: 'guiones.html', source: html
            .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
            .replace(/^[ \t]*<noscript>[\s\S]*?<\/noscript>/m, `<noscript><main><h1>${title}</h1>${content}</main></noscript>`)
            .replace(/(<meta name="robots" content=")[^"]*/g, '$1noindex, nofollow')
            .replace(/<meta property="og:image:(?:width|height|type)"[^>]*>/g, '')
            .replace(/https:\/\/res\.cloudinary\.com\/kyt3rjjz\/image\/upload\/[^"]+\/metodosk\/sk-14/g, 'https://scarlettcordova.com/media-kit/scarlett-15.webp'),
          })
        } else if (route === 'preventa') index.source = html
        else this.emitFile({ type: 'asset', fileName: route + '.html', source: html })
      }
    },
  }],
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
