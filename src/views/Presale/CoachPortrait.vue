<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

defineProps<{ start: string }>()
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
    gsap.from('.date', { y: 12, duration: .65, ease: 'power2.out' })
    gsap.timeline({ scrollTrigger: { trigger: target, start: 'top 12%', end: 'bottom top', scrub: true } })
      .to(state, { progress: 1, ease: 'none', onUpdate: draw }, 0)
      .to('img', { yPercent: 4, ease: 'none' }, 0)
      .to('.date', { yPercent: -25, ease: 'none' }, 0)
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
  <figure ref="figure" class="portrait">
    <div class="disc"></div>
    <canvas ref="canvas" aria-hidden="true"></canvas>
    <div class="photo">
      <img src="/media-kit/scarlett.webp" alt="Scarlett Córdova, entrenadora personal" width="523" height="900" fetchpriority="high" />
    </div>
    <figcaption class="date">
      <i :class="start ? 'fa-regular fa-calendar' : 'fa-solid fa-award'" aria-hidden="true"></i>
      <span>{{ start ? 'Inicio del grupo' : 'Entrenadora' }}<strong>{{ start || 'Certificada ISSA' }}</strong></span>
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
.portrait { position: relative; align-self: center; width: min(100%, 430px); aspect-ratio: 1.12; margin-top: 1.4rem; }
.disc, canvas, .photo, img, .date { position: absolute; }
.disc {
  inset: 12% -2% -27% 0; border-radius: 50%;
  background: linear-gradient(135deg, $lpb-aqua 12%, $lpb-celeste 100%);
  &::after { content: ''; position: absolute; inset: -4%; border-radius: 50%; border: 1px solid rgba($lpb-cafe,.24); }
}
canvas { inset: -9% -15% auto; width: 130%; height: 130%; pointer-events: none; }
.photo { inset: 0 -4% 0 0; overflow: hidden; clip-path: ellipse(54% 76% at 45% 59%); }
img { width: 90%; max-width: none; bottom: auto; right: 0; }
.date {
  left: -1%; bottom: 9%; background: rgba(white,.96); box-shadow: 0 10px 44px rgba($lpb-cafe,.1);
  display: flex; align-items: center; border-radius: 18px; padding: .8rem 1rem; gap: .75rem;
  font-weight: 550; font-size: .75rem; line-height: 1.35;
  i { font-size: 1.25rem; color: var(--accent-deep); }
  strong { display: block; font-size: 1.05rem; font-weight: 800; }
}
@media (min-width: 880px) {
  .portrait { margin: 0; align-self: flex-end; width: 48%; aspect-ratio: .94; }
  .photo { right: -8%; clip-path: ellipse(55% 77% at 43% 57%); }
  img { width: 95%; right: -4%; }
  .disc { inset: 10% -8% -14% -2%; }
  .date { left: -3%; bottom: 12%; font-size: .85rem; padding: 1.1rem 1.4rem; gap: 1rem; strong { font-size: 1.28rem; } i { font-size: 1.5rem; } }
}
</style>
