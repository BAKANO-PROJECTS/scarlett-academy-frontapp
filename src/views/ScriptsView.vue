<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scripts } from '@/config/scripts'

const portrait = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const feedback = ref('')
let timer: number | undefined
let motion: gsap.MatchMedia | undefined

async function copy(text: string, label: string) {
  window.clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(text)
    feedback.value = label
  } catch {
    feedback.value = 'Selecciona el texto para copiarlo manualmente.'
  }
  timer = window.setTimeout(() => { feedback.value = '' }, 2400)
}

onMounted(() => {
  gsap.registerPlugin(ScrollTrigger)
  motion = gsap.matchMedia()
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const target = portrait.value!
    const layer = canvas.value!
    const state = { progress: 0 }
    let scene: ReturnType<typeof import('./Presale/bands').createBands>
    let active = true
    const draw = () => {
      if (target.getBoundingClientRect().bottom > 0 && !document.hidden) scene?.draw(state.progress)
    }
    gsap.timeline({ scrollTrigger: { trigger: target, start: 'top top', end: 'bottom top', scrub: true } })
      .to(target.querySelector('img'), { yPercent: 8, ease: 'none' }, 0)
      .to(state, { progress: 1, onUpdate: draw, ease: 'none' }, 0)
    if (window.WebGL2RenderingContext) {
      import('./Presale/bands').then(({ createBands }) => {
        if (active) {
          scene = createBands(layer)
          draw()
        }
      }).catch(() => { /* Se conserva el retrato estático. */ })
    }
    return () => {
      active = false
      scene?.dispose()
    }
  })
})
onBeforeUnmount(() => {
  window.clearTimeout(timer)
  motion?.revert()
})
</script>

<template>
  <div class="reader">
    <header>
      <div class="cover">
        <div class="title">
          <p>Scarlett Academy</p>
          <h1>Guiones de<br /><em>Scarlett Córdova</em></h1>
          <button class="share" @click="copy('https://scarlettcordova.com/guiones', 'Enlace copiado')">
            <i class="fa-solid fa-link" aria-hidden="true"></i> Copiar enlace
          </button>
        </div>
        <figure ref="portrait">
          <img src="/media-kit/scarlett-15.webp" alt="Scarlett Córdova" fetchpriority="high" width="1280" height="1920" />
          <canvas ref="canvas" aria-hidden="true"></canvas>
        </figure>
      </div>
    </header>
    <div class="layout">
      <nav aria-label="Índice de guiones">
        <a v-for="(script, i) in scripts" :key="script.title" :href="'#guion-' + (i + 1)">
          <span>{{ i + 1 }}</span><span>{{ script.title }}</span>
        </a>
      </nav>
      <div class="pages">
        <article v-for="(script, i) in scripts" :id="'guion-' + (i + 1)" :key="script.title">
          <h2>{{ script.title }}</h2>
          <p>{{ script.text }}</p>
          <button @click="copy(script.text, 'Guion copiado')" :aria-label="'Copiar guion de ' + script.title">
            <i class="fa-regular fa-copy" aria-hidden="true"></i> Copiar guion
          </button>
        </article>
      </div>
    </div>
    <p role="status" class="notice">{{ feedback }}</p>
  </div>
</template>

<style scoped lang="scss">
.reader { background: $lpb-crema; color: $lpb-cafe; font-family: $font-sans; }
header { background: #192527; color: white; }
.cover, .layout { max-width: 1100px; margin: auto; padding-inline: 1.25rem; }
.cover { display: flex; position: relative; overflow: hidden; }
.title { position: relative; z-index: 1; padding-block: 2rem; }
.title p { font: 600 .73rem $font-mono; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 1.1rem 0 1.5rem; font: 480 clamp(2rem, 8.6vw, 5.1rem)/1.04 $font-display; letter-spacing: -.05em; }
em { color: #a7e4dd; }
figure { position: absolute; inset: 0 0 0 auto; width: 56%; overflow: hidden; mask-image: linear-gradient(90deg, transparent, black 65%); }
img, canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
img { object-fit: cover; object-position: 50% 13%; }
canvas { opacity: .24; pointer-events: none; transform: translateY(35%); }
button, nav a { min-height: 44px; display: inline-flex; align-items: center; gap: .65rem; font-size: .85rem; font-weight: 700; }
.share { border-radius: 2rem; padding: 0 1rem; background: #a7e4dd; color: #192527; }
nav { display: flex; flex-wrap: wrap; padding-block: 1rem; gap: .5rem; }
nav a { justify-content: center; min-width: 44px; border-radius: 50%; background: white; }
nav a span:last-child { display: none; }
nav a:hover, nav a:focus-visible { background: $lpb-aqua; }
article { padding-block: 1.6rem; border-top: 1px solid #d8cfc8; scroll-margin-top: 1rem; }
h2 { font: 550 clamp(1.65rem, 4vw, 2.35rem)/1.15 $font-display; letter-spacing: -.035em; }
article p { font-size: clamp(1.07rem, 1.65vw, 1.25rem); line-height: 1.7; margin: 1rem 0 .6rem; }
article button { color: #215653; }
button:hover { text-decoration: underline; }
:is(a, button):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.notice:not(:empty) { position: fixed; bottom: 1.5rem; left: 50%; transform: translateX(-50%); padding: .75rem 1rem; background: #192527; color: white; border-radius: 1rem; z-index: 2; }
@media (min-width: 760px) {
  img { object-position: 50% 3%; }
  .title { padding-block: 4rem; }
  .layout { display: flex; gap: 5vw; padding-block: 2rem; }
  nav { position: sticky; top: 1rem; align-self: start; flex: 0 0 15rem; flex-direction: column; gap: 0; padding: 0; }
  nav a { border-radius: .5rem; background: transparent; justify-content: flex-start; padding: 0 .65rem; }
  nav a span:first-child { color: #215653; width: 1.2rem; }
  nav a span:last-child { display: block; }
  article:first-child { border: 0; padding-top: .4rem; }
}
</style>
