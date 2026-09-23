<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis } from '@/composables/useSmoothScroll'
import { useCloudinary } from '@/composables/useCloudinary'

const { scarlett } = useCloudinary()
const root = ref<HTMLElement | null>(null)
const current = ref(0)
const scenes = [
  { photo: 'heroine', word: 'Soy Scarlett.', name: 'Scarlett Córdova', discipline: 'Entrenadora personal', line: 'Te acompaño a entrenar con un plan y avanzar desde tu nivel.', alt: 'Scarlett Córdova, entrenadora', chapter: 'Quién soy' },
  { photo: 'editorial', word: 'Tu método.', name: 'Método SK', discipline: 'Entrenamiento + nutrición', line: '3 meses con un plan para casa o gimnasio.', alt: 'Scarlett Córdova, Método SK', chapter: 'Método SK' },
  { photo: 'warm', word: 'Más tú.', name: 'Recomposición o volumen', discipline: 'Tu objetivo, tu reto', line: 'Define tu objetivo. Empieza tu proceso conmigo.', alt: 'Scarlett Córdova sonriendo', chapter: 'Tu reto' },
] as const

let media: ReturnType<typeof gsap.matchMedia> | undefined
let storyTrigger: ScrollTrigger | undefined
const enhanced = ref(false)
const chapterStops = [0, 0.49, 0.91]

const goToScene = (index: number) => {
  if (!storyTrigger) return
  const progress = chapterStops[index] ?? 0
  const top = storyTrigger.start + (storyTrigger.end - storyTrigger.start) * progress
  const smooth = getLenis()
  if (smooth) smooth.scrollTo(top, { duration: 0.8 })
  else window.scrollTo({ top, behavior: 'smooth' })
}

onMounted(() => {
  if (!root.value) return
  gsap.registerPlugin(ScrollTrigger)
  const section = root.value
  media = gsap.matchMedia()
  media.add({
    desktop: '(min-width: 761px)',
    mobile: '(max-width: 760px)',
    small: '(max-width: 700px)',
    reduce: '(prefers-reduced-motion: reduce)',
    short: '(max-height: 500px)',
  }, (context) => {
    if (context.conditions?.reduce || context.conditions?.short) return
    const navOffset = context.conditions?.small ? 76 : 88
    const panels = gsap.utils.toArray<HTMLElement>('.photo-story__scene', section)
    const ring = section.querySelector('.photo-story__ring')
    section.classList.add('is-enhanced')
    enhanced.value = true
    current.value = 0

    // CSS supplies the sticky stage. The timeline observes natural page scroll;
    // no scroll interception, pin spacer, autoplay, or additional scrolling layer.
    gsap.set(panels.slice(1), { clipPath: 'inset(0 0 0 100%)' })
    gsap.set(section.querySelector('.photo-story__progress-fill'), { scaleX: 0 })
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: () => `top ${navOffset}px`,
        end: 'bottom bottom',
        scrub: 0.65,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        const time = timeline.time()
        current.value = time < 1.2 ? 0 : time < 2.75 ? 1 : 2
      },
    })

    storyTrigger = timeline.scrollTrigger

    // Entrance moves visible letters, without an opacity gate on the headline.
    // Its wrapper has a separate scroll exit, so the two timelines never fight.
    if (window.scrollY < section.offsetTop + 100) {
      gsap.fromTo(panels[0]!.querySelectorAll('.photo-story__letter'),
        { yPercent: 38, rotate: 3 },
        { yPercent: 0, rotate: 0, duration: 1.05, stagger: 0.025, ease: 'power3.out' })
    }
    timeline.fromTo(panels[0]!.querySelector('.photo-story__words'),
      { y: 0, opacity: 1 }, { y: -50, opacity: 0, duration: 0.75, ease: 'power2.in' }, 0.78)

    panels.forEach((panel, index) => {
      const photo = panel.querySelector('img')
      const letters = panel.querySelectorAll('.photo-story__letter')
      const meta = panel.querySelector('.photo-story__person')
      const line = panel.querySelector('.photo-story__line')
      const entry = index === 0 ? 0 : 0.75 + (index - 1) * 1.55

      if (index > 0) {
        timeline.to(panel, { clipPath: 'inset(0 0 0 0%)', duration: 0.95, ease: 'power2.inOut' }, entry)
        timeline.fromTo(letters,
          { yPercent: 112, rotate: 5 },
          { yPercent: 0, rotate: 0, stagger: 0.027, duration: 0.72, ease: 'power3.out' }, entry + 0.26)
        timeline.fromTo([meta, line], { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.1 }, entry + 0.44)
      }
      timeline.fromTo(photo, { scale: 1.055, xPercent: 2 },
        { scale: 1, xPercent: 0, duration: index === 2 ? 1.8 : 1.65 }, entry)
    })

    timeline.to(ring, { rotation: 160, duration: 4.1 }, 0)
    timeline.fromTo(section.querySelector('.photo-story__ring-track'),
      { strokeDashoffset: 452.4 }, { strokeDashoffset: 0, duration: 3.7 }, 0.2)
    timeline.to(section.querySelector('.photo-story__progress-fill'), { scaleX: 1, duration: 4.1 }, 0)

    return () => {
      section.classList.remove('is-enhanced')
      enhanced.value = false
      storyTrigger = undefined
      current.value = 0
    }
  }, section)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section id="metodo" ref="root" class="photo-story" aria-label="Entrena con Scarlett Córdova">
    <div class="photo-story__stage">
      <header class="photo-story__header">
        <p>{{ current === 0 ? 'Scarlett Córdova · Entrenadora' : 'Scarlett Córdova · Método SK' }}</p>
        <span class="photo-story__counter" aria-hidden="true">0{{ current + 1 }} <span>/ 03</span></span>
      </header>

      <div class="photo-story__scenes">
        <article
          v-for="(scene, index) in scenes"
          :key="scene.photo"
          class="photo-story__scene"
          :class="`photo-story__scene--${index + 1}`"
        >
          <div class="photo-story__photo">
            <img
              :src="scarlett(scene.photo, { w: 1100 })"
              :srcset="`${scarlett(scene.photo, { w: 660 })} 660w, ${scarlett(scene.photo, { w: 1100 })} 1100w, ${scarlett(scene.photo, { w: 1500 })} 1500w`"
              sizes="(max-width: 760px) 100vw, 50vw"
              :alt="scene.alt"
              width="1100"
              height="1650"
              loading="eager"
              :fetchpriority="index === 0 ? 'high' : 'low'"
              decoding="async"
            />
          </div>

          <div class="photo-story__person">
            <span>{{ scene.discipline }}</span>
            <p>{{ scene.name }}</p>
          </div>

          <div class="photo-story__words">
            <component :is="index === 0 ? 'h1' : 'h2'" :aria-label="scene.word">
              <span class="photo-story__word" aria-hidden="true">
                <span v-for="(letter, i) in scene.word" :key="i" :class="['photo-story__letter', { 'photo-story__letter--space': letter === ' ' }]">{{ letter === ' ' ? '\u00a0' : letter }}</span>
              </span>
            </component>
            <p class="photo-story__line">{{ scene.line }}</p>
          </div>
        </article>
      </div>

      <svg class="photo-story__ring" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle class="photo-story__ring-track" cx="90" cy="90" r="72" stroke="currentColor" stroke-width="0.7" stroke-dasharray="452.4" />
        <path d="M90 4v28M90 148v28M4 90h28M148 90h28" stroke="currentColor" stroke-width="0.7" />
        <circle cx="90" cy="18" r="4" fill="currentColor" />
      </svg>

      <footer class="photo-story__footer">
        <span class="photo-story__signature"><span class="photo-story__scroll-cue">Desliza para descubrir ↓</span><span class="photo-story__static-signature">Entrena. Nútrete. Avanza.</span></span>
        <a href="#productos">Encuentra tu camino <span aria-hidden="true">↗</span></a>
      </footer>
      <nav v-if="enhanced" class="photo-story__chapters" aria-label="Escenas del hero">
        <button v-for="(scene, index) in scenes" :key="scene.photo" type="button"
          :aria-label="`Ver escena ${index + 1}: ${scene.name}`"
          :aria-current="current === index ? 'step' : undefined"
          :class="{ 'is-current': current === index }" @click="goToScene(index)">
          <span>0{{ index + 1 }}</span><span>{{ scene.chapter }}</span>
        </button>
      </nav>
      <div class="photo-story__progress" aria-hidden="true"><span class="photo-story__progress-fill" /></div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.photo-story {
  --story-bg: #{$lpb-cream};
  background: var(--story-bg);
  color: $lpb-black;
  position: relative;

  &__stage { position: relative; isolation: isolate; }
  &__header {
    position: relative;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 30px 5%;

    p { margin: 0; font-family: inherit; font-size: 11px; font-weight: 500; letter-spacing: .1em; line-height: 1.5; text-transform: uppercase; }
  }
  &__counter { display: none; font-size: 12px; font-variant-numeric: tabular-nums; letter-spacing: .06em; span { color: $lpb-muted; margin-left: 8px; } }
  &__scene { position: relative; min-height: 650px; background: var(--story-bg); overflow: hidden; }
  &__scene--2 { --story-bg: #e9e5dc; }
  &__scene--3 { --story-bg: #{$lpb-paper}; }
  &__photo {
    position: absolute;
    inset: 0 0 0 49%;
    overflow: hidden;

    img { width: 100%; height: 100%; object-fit: cover; object-position: center 18%; transform-origin: center top; }
  }
  &__person {
    position: absolute;
    top: 13%;
    left: 5%;
    z-index: 2;

    > span { display: block; margin-bottom: 10px; color: $lpb-green-dark; font-size: 10px; font-weight: 600; letter-spacing: .15em; text-transform: uppercase; }
    > p { margin: 0; font-size: clamp(17px, 1.8vw, 26px); line-height: 1.4; letter-spacing: -.025em; }
  }
  &__words { position: absolute; z-index: 3; bottom: 12%; left: 5%; right: 3%; }
  &__words :is(h1, h2) {
    margin: 0 0 14px;
    font-size: clamp(70px, 11vw, 170px);
    font-weight: 500;
    font-family: inherit;
    line-height: 1;
    letter-spacing: -.075em;
    text-wrap: nowrap;
  }
  &__scene--1 .photo-story__words h1 { font-size: clamp(60px, 8.1vw, 132px); }
  &__word { display: inline-flex; overflow: hidden; padding: .08em .05em .12em 0; margin-bottom: -.12em; }
  &__letter { display: inline-block; }
  &__letter--space { min-width: .3em; }
  &__line { margin: 0; font-size: clamp(13px, 1.2vw, 17px); line-height: 1.5; }
  &__ring { display: none; position: absolute; top: 27%; left: 5%; width: clamp(100px, 13vw, 180px); color: $lpb-green-dark; z-index: 4; pointer-events: none; }
  &__footer {
    display: flex;
    position: relative;
    z-index: 5;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 20px 5%;
    min-height: 76px;

    a { display: inline-flex; align-items: center; gap: 24px; min-height: 44px; color: inherit; text-decoration: none; font-size: 12px; border-bottom: 1px solid $lpb-muted; }
    a:focus-visible { outline: 2px solid $lpb-green-dark; outline-offset: 5px; }
    a span { font-size: 20px; }
  }
  &__scroll-cue { display: none; }
  &.is-enhanced &__scroll-cue { display: inline; }
  &.is-enhanced &__static-signature { display: none; }
  &__signature { font-size: 11px; letter-spacing: .03em; }
  &__chapters {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding-inline: 5%;
    gap: 12px;
    position: relative;
    z-index: 5;
    button {
      display: flex; align-items: center; justify-content: center; gap: 10px;
      min-height: 44px; border-top: 1px solid $lpb-line;
      font-size: 10px; letter-spacing: .06em; color: $lpb-muted;
      transition: color .2s, border-color .2s;
      &.is-current { border-color: $lpb-green-dark; color: $lpb-black; }
      &:hover { color: $lpb-green-dark; }
      &:focus-visible { outline: 2px solid $lpb-green-dark; outline-offset: -3px; }
      > span:first-child { font-variant-numeric: tabular-nums; }
    }
  }
  &__progress { display: none; height: 2px; background: $lpb-line; }
  &__progress-fill { display: block; width: 100%; height: 100%; background: $lpb-green-dark; transform-origin: left; }

  &.is-enhanced {
    height: 280svh;

    .photo-story__stage { position: sticky; top: 88px; height: calc(100svh - 88px); display: grid; grid-template-rows: auto 1fr auto 44px 2px; overflow: hidden; }
    .photo-story__scenes { position: relative; min-height: 0; }
    .photo-story__scene { position: absolute; inset: 0; min-height: 0; }
    .photo-story__counter, .photo-story__progress, .photo-story__ring { display: block; }
    .photo-story__scene--1 { z-index: 1; }
    .photo-story__scene--2 { z-index: 2; }
    .photo-story__scene--3 { z-index: 3; }
  }
}

@media (max-width: 760px) {
  .photo-story {
    &__header { padding: 20px 6%; gap: 14px; p { font-size: 9px; max-width: 32ch; } }
    &__counter { flex-shrink: 0; font-size: 11px; }
    &__scene { min-height: 660px; }
    &__photo {
      inset: 0 0 0 13%;
      img { object-position: center 12%; }
      &::after { content: ''; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, var(--story-bg) 92%); }
    }
    &__person { left: 6%; top: 6%; max-width: 38%; padding: 12px 14px; background: rgba($lpb-cream, .94); > span { font-size: 9px; line-height: 1.5; } > p { font-size: 16px; line-height: 1.25; } }
    &__words { left: 6%; right: 4%; bottom: 7%; }
    &__words :is(h1, h2) { font-size: clamp(42px, 16vw, 110px); letter-spacing: -.07em; margin-bottom: 12px; }
    &__scene--1 .photo-story__words h1 { font-size: clamp(36px, 12vw, 90px); }
    &__scene--2 .photo-story__words h2 { font-size: clamp(38px, 13.8vw, 96px); }
    &__line { font-size: 12px; }
    &__ring { top: 38%; left: -40px; width: 110px; }
    &__footer { padding: 12px 6%; min-height: 70px; a { font-size: 11px; gap: 14px; } }
    &__signature { font-size: 9px; max-width: 12ch; line-height: 1.6; }
    &.is-enhanced { height: 235svh; }
  }
}

@media (max-width: 700px) {
  .photo-story.is-enhanced .photo-story__stage { top: 76px; height: calc(100svh - 76px); }
}

@media (prefers-reduced-motion: reduce), (max-height: 500px) {
  .photo-story__scene + .photo-story__scene { border-top: 1px solid $lpb-line; }
}
</style>
