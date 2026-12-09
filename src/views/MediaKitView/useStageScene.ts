import { ref } from 'vue'
import type { Ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { useCloudinary } from '@/composables/useCloudinary'
import { REELS, reelSrc } from './content'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

interface StageRefs {
  root: Ref<HTMLElement | undefined>
  stage: Ref<HTMLElement | undefined>
  canvas: Ref<HTMLCanvasElement | undefined>
  intro: Ref<HTMLElement | undefined>
  card: Ref<HTMLElement | undefined>
}

// Escena 3D del inicio (túnel → sala → reels) atada al scroll, línea de avance y entrada de las secciones.
export function useStageScene({ root, stage, canvas, intro, card }: StageRefs) {
  const { scarlett } = useCloudinary()
  const active = ref(-1)
  const paused = ref(false)
  const motion = ref(true)

  let scene: Awaited<ReturnType<typeof import('@/composables/mediaKitScene').createMediaKitScene>> | null = null
  let ctx: gsap.Context | null = null
  let progress: ScrollTrigger | null = null

  function onResize() { scene?.resize() }

  function togglePause() {
    paused.value = !paused.value
    scene?.setPaused(paused.value)
  }

  async function mountScene() {
    // Línea de avance: con ScrollTrigger y no con animation-timeline, que en Safari de iPhone se llenaba y volvía a cero
    const bar = document.querySelector<HTMLElement>('.mk__progress')
    progress = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (st) => bar?.style.setProperty('transform', `scaleX(${st.progress.toFixed(4)})`) })

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const gl = document.createElement('canvas').getContext('webgl2')
    if (reduce || !gl) { motion.value = false; return }

    const mobile = window.innerWidth < 768
    // Con el dedo, encajar en cada reel se siente como si la página te subiera y bajara sola
    const touch = matchMedia('(pointer: coarse)').matches
    const { createMediaKitScene } = await import('@/composables/mediaKitScene')
    try {
      scene = await createMediaKitScene({
        canvas: canvas.value!,
        reels: REELS.map((r) => ({ code: r.code, ...reelSrc(r.code) })),
        photos: (['heroine', 'portrait', 'warm', 'editorial'] as const).map((k) => scarlett(k, { w: 640, format: 'webp' })),
        cutout: '/media-kit/scarlett.webp',
        mobile,
      })
    } catch {
      motion.value = false
      return
    }
    window.addEventListener('resize', onResize)

    const total = 2 + REELS.length + 1
    const state = { p: 0 }
    ctx = gsap.context(() => {
      gsap.to(state, {
        p: total,
        ease: 'none',
        onUpdate: () => {
          const p = state.p
          scene?.setProgress(p)
          const step = p - 2
          const i = Math.floor(step)
          const t = step - i
          active.value = i >= 0 && i < REELS.length ? i : -1
          intro.value?.style.setProperty('--o', String(1 - Math.min(1, p / 0.45)))
          const k = Math.min(1, t / 0.18) * (1 - Math.max(0, (t - 0.82) / 0.18))
          card.value?.style.setProperty('--o', String(active.value < 0 ? 0 : k))
        },
        scrollTrigger: {
          trigger: stage.value,
          start: 'top top',
          end: () => `+=${window.innerHeight * total * (mobile ? 0.75 : 0.9)}`,
          pin: true,
          scrub: mobile ? 0.6 : 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap: touch ? undefined : {
            // Solo encaja en los reels; el túnel se recorre libre
            snapTo: (v: number) => {
              const p = v * total
              if (p < 1.6 || p > total - 0.6) return v
              return (Math.min(REELS.length - 1, Math.max(0, Math.round(p - 2.5))) + 2.5) / total
            },
            duration: { min: 0.25, max: 0.8 },
            delay: 0.15,
            inertia: false,
            ease: 'power2.inOut',
          },
          onToggle: (self) => scene?.setRunning(self.isActive),
        },
      })
      gsap.set('.mk-reveal', { y: 32, opacity: 0 })
      ScrollTrigger.batch('.mk-reveal', {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }),
      })
    }, root.value)
  }

  function disposeScene() {
    window.removeEventListener('resize', onResize)
    progress?.kill()
    ctx?.revert()
    scene?.dispose()
  }

  return { active, paused, motion, togglePause, mountScene, disposeScene }
}
