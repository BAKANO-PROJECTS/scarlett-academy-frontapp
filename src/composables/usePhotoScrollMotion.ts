import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Photo movement follows scroll in both directions; matchMedia restores static styles. */
export function usePhotoScrollMotion(scope: Ref<HTMLElement | null>) {
  let media: ReturnType<typeof gsap.matchMedia> | undefined
  let disposed = false
  const cleanups: Array<() => void> = []

  onMounted(() => {
    if (!scope.value) return
    media = gsap.matchMedia()
    media.add({
      desktop: '(min-width: 701px)',
      mobile: '(max-width: 700px)',
      reduce: '(prefers-reduced-motion: reduce)',
    }, context => {
      if (context.conditions?.reduce || !scope.value) return
      const mobile = Boolean(context.conditions?.mobile)

      scope.value.querySelectorAll<HTMLElement>('[data-photo-motion]').forEach(frame => {
        const image = frame.querySelector('img')
        const progress = frame.querySelector('.photo-progress')
        if (!image) return
        const hero = frame.dataset.photoMotion === 'hero'
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: frame,
            start: hero && !mobile ? 'top top+=88' : 'top bottom',
            end: 'bottom top',
            scrub: mobile ? 0.3 : 0.65,
            invalidateOnRefresh: true,
          },
        })

        // The top origin protects faces. Overscan covers the frame at both endpoints.
        timeline.fromTo(image,
          { scale: hero ? 1 : (mobile ? 1.045 : 1.09), yPercent: 0, transformOrigin: '50% 0%' },
          { scale: hero ? (mobile ? 1.055 : 1.12) : (mobile ? 1.03 : 1.055), yPercent: mobile ? -1 : -2, duration: 1 },
          0,
        )
        if (progress) timeline.fromTo(progress,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 1 }, 0,
        )

        if (!hero) {
          gsap.fromTo(frame,
            { clipPath: `inset(0 ${mobile ? 3 : 6}% 0 ${mobile ? 3 : 6}%)` },
            {
              clipPath: 'inset(0 0% 0 0%)', ease: 'none',
              scrollTrigger: {
                trigger: frame, start: 'top 95%', end: 'top 45%',
                scrub: mobile ? 0.3 : 0.65, invalidateOnRefresh: true,
              },
            },
          )
        }
      })
    }, scope.value)

    const refresh = () => { if (!disposed) ScrollTrigger.refresh() }
    scope.value.querySelectorAll('img').forEach(image => {
      if (image.complete) return
      image.addEventListener('load', refresh, { once: true })
      cleanups.push(() => image.removeEventListener('load', refresh))
    })
    document.fonts?.ready.then(refresh)
  })

  onBeforeUnmount(() => {
    disposed = true
    cleanups.forEach(cleanup => cleanup())
    media?.revert()
  })
}
