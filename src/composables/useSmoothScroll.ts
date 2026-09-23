import Lenis from 'lenis'
import { onBeforeUnmount, onMounted } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gsap } from 'gsap'

gsap.registerPlugin(ScrollTrigger)

let instance: Lenis | null = null

export const useSmoothScroll = () => {
  let owned: Lenis | null = null
  let frameId = 0
  let preference: MediaQueryList | undefined

  const stop = () => {
    cancelAnimationFrame(frameId)
    if (!owned) return
    owned.destroy()
    if (instance === owned) instance = null
    owned = null
  }

  const syncPreference = () => {
    if (preference?.matches) {
      stop()
      return
    }
    if (instance) return
    owned = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
      stopInertiaOnNavigate: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    })
    instance = owned
    owned.on('scroll', ScrollTrigger.update)
    const raf = (time: number) => {
      if (!owned) return
      owned.raf(time)
      frameId = requestAnimationFrame(raf)
    }
    frameId = requestAnimationFrame(raf)
  }

  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    preference.addEventListener('change', syncPreference)
    syncPreference()
  })

  onBeforeUnmount(() => {
    preference?.removeEventListener('change', syncPreference)
    stop()
  })
}

export const getLenis = () => instance
