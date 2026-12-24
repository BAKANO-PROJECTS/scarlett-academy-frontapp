<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const photos = [
  { src: '/media-kit/scarlett-15.webp', alt: 'Scarlett Córdova, entrenadora personal de Scarlett Academy' },
  { src: '/media-kit/scarlett-13.webp', alt: 'Scarlett sentada en un banco de entrenamiento' },
  { src: '/media-kit/scarlett-16.webp', alt: 'Retrato de perfil de Scarlett Córdova' },
]
const props = defineProps<{ photo?: number }>()
const index = ref(props.photo ?? 0)
function move(delta: number) {
  index.value = (index.value + delta + photos.length) % photos.length
}
gsap.registerPlugin(ScrollTrigger)
const figure = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
let motion: gsap.MatchMedia | undefined

onMounted(() => {
  motion = gsap.matchMedia()
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const target = figure.value!
    const layer = canvas.value!
    const state = { progress: 0 }
    let scene: ReturnType<typeof import('./bands').createBands> | undefined
    let visible = false
    let disposed = false
    const draw = () => { if (visible && !document.hidden) scene?.draw(state.progress) }
    if (!window.IntersectionObserver || !window.ResizeObserver) return
    const observer = new IntersectionObserver(async ([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible && !scene && window.WebGL2RenderingContext) {
        const photo = target.querySelector('img')
        await photo?.decode().catch(() => {})
        if (disposed || !visible) return
        try {
          const { createBands } = await import('./bands')
          if (!disposed && !scene) scene = createBands(layer)
        } catch { /* El retrato conserva el fondo estático. */ }
      }
      draw()
    })
    observer.observe(target)
    const size = new ResizeObserver(draw)
    size.observe(target)
    document.addEventListener('visibilitychange', draw)
    gsap.timeline({ scrollTrigger: { trigger: target, start: 'top top', end: 'bottom top', scrub: true } })
      .to(state, { progress: 1, ease: 'none', onUpdate: draw }, 0)
      .to('.photo', { yPercent: 6, ease: 'none' }, 0)
      .to('.controls', { y: -20, ease: 'none' }, 0)
    return () => {
      disposed = true
      observer.disconnect()
      size.disconnect()
      document.removeEventListener('visibilitychange', draw)
      scene?.dispose()
    }
  }, figure.value)
})
onBeforeUnmount(() => motion?.revert())
</script>

<template>
  <figure ref="figure" class="portrait" aria-label="Fotos de Scarlett">
    <div class="photo">
      <Transition name="crossfade">
        <img :key="index" :src="photos[index]!.src" :alt="photos[index]!.alt" :class="'shot-' + index"
          width="1280" height="1920" fetchpriority="high" />
      </Transition>
    </div>
    <canvas ref="canvas" aria-hidden="true"></canvas>
    <figcaption class="controls">
      <span aria-live="polite" aria-atomic="true">0{{ index + 1 }} <span class="rule"></span> 03</span>
      <button aria-label="Foto anterior" @click="move(-1)"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button>
      <button aria-label="Siguiente foto" @click="move(1)"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
.portrait { position: absolute; inset: 0; margin: 0; pointer-events: none; }
.photo, img, canvas, .controls { position: absolute; }
.photo {
  width: min(85vw, 410px); height: 100%; right: -15%; top: 0;
  mask-image: linear-gradient(90deg, transparent, #000 49%);
}
img { width: 100%; height: auto; top: 8%; mask-image: linear-gradient(transparent, #000 6% 42%, transparent 73%); }
.shot-1 { top: -1%; }
.shot-2 { top: -2%; }
canvas {
  right: -34%; top: 0; width: 86%; height: 60%; opacity: .32;
  mask-image: radial-gradient(ellipse 66% 74% at 54% 40%, transparent 55%, #000 90%), linear-gradient(90deg, transparent, #000 17%);
  mask-composite: intersect;
}
.controls {
  z-index: 2; display: none; right: max(var(--gutter), (100% - 1200px)/2); bottom: 2.5rem; pointer-events: auto;
  align-items: center; gap: .6rem;
  > span { display: flex; align-items: center; gap: .85rem; margin-right: 1rem; font: 550 .84rem $font-mono; }
  .rule { width: 48px; height: 1px; background: rgba(white,.6); }
  button {
    width: 46px; height: 46px; border-radius: 50%; border: 1px solid rgba(white,.6);
    transition: background .2s; background: rgba(black,.18);
    &:hover { background: white; color: #131d20; }
  }
}
@media (prefers-reduced-motion: no-preference) {
  .crossfade-enter-active, .crossfade-leave-active { transition: opacity .55s; }
  .crossfade-enter-from, .crossfade-leave-to { opacity: 0; }
}
@media (min-width: 760px) {
  .photo { width: min(64vw, 890px); right: max(-8%, (100% - 1540px)/2); mask-image: linear-gradient(90deg, transparent 2%, #000 42% 86%, transparent 100%); }
  img { top: 74px; mask-image: linear-gradient(transparent, #000 7% 75%, rgba(black,.45)); height: calc(100% - 74px); object-fit: cover; object-position: center top; }
  .shot-1, .shot-2 { top: 56px; object-position: center 12%; height: calc(100% - 56px); }
  .controls { display: flex; }
  canvas { width: min(70vw, 1020px); height: 120%; top: -8%; right: max(-12%, (100% - 1580px)/2); }
}
@media (min-width: 760px) and (max-width: 1070px) {
  .controls > span { display: none; }
}
</style>
