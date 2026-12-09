<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { BRANDS, MARQUEE, REELS, c, canHover, logo, motionReduced, reelSrc } from './content'
import { useMediaKitData } from './useMediaKitData'

// "Marcas que crecieron con Scarlett": carrusel de logos y muro de reels.
const { reelStats } = useMediaKitData()

// Muro de marcas: el reel se reproduce al pasar el mouse o, en celular, al quedar a la vista
function playCard(e: Event, on: boolean) {
  const v = (e.currentTarget as HTMLElement).querySelector('video')
  if (!v || motionReduced()) return
  if (on) { v.preload = 'auto'; v.play().catch(() => {}) } else v.pause()
}
let cardObserver: IntersectionObserver | null = null
function watchCards() {
  if (canHover || motionReduced()) return
  cardObserver = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target.querySelector('video')
      if (!v) continue
      if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}) } else v.pause()
    }
  }, { threshold: 0.6 })
  document.querySelectorAll('.work__card').forEach((el) => cardObserver!.observe(el))
}
onMounted(watchCards)
onBeforeUnmount(() => cardObserver?.disconnect())
</script>

<template>
  <section class="band work-band">
    <p class="eyebrow mk-reveal">Ya confiaron en ella</p>
    <h2 class="mk-reveal">Marcas que crecieron con Scarlett</h2>
    <p class="lead mk-reveal">Pasa el cursor (o desliza en el celular) y mira el reel que hizo con cada marca, con sus cifras reales.</p>
  </section>

  <div class="marquee" aria-label="Marcas con las que trabajó">
    <div v-for="row in 2" :key="row" class="marquee__row" :class="{ 'marquee__row--rev': row === 2 }">
      <ul class="marquee__track">
        <li v-for="(h, i) in [...MARQUEE, ...MARQUEE]" :key="h + i" :aria-hidden="i >= MARQUEE.length">
          <img :src="logo(h)" :alt="BRANDS[h]!.name" width="64" height="64" loading="lazy" />
          <span>{{ BRANDS[h]!.name }}</span>
        </li>
      </ul>
    </div>
  </div>

  <section class="band work-band work-band--grid">
    <ul class="work">
      <li v-for="(r, i) in REELS" :key="r.code" class="work__card mk-reveal"
        @pointerenter="canHover && playCard($event, true)" @pointerleave="canHover && playCard($event, false)"
        @focusin="playCard($event, true)" @focusout="playCard($event, false)">
        <a :href="`https://www.instagram.com/reel/${r.code}/`" target="_blank" rel="noopener" :aria-label="`Ver el reel de ${r.brand} en Instagram`">
          <video :poster="reelSrc(r.code).cover" :src="reelSrc(r.code).video" muted loop playsinline preload="none" width="480" height="853" aria-hidden="true"></video>
          <span class="work__shade" aria-hidden="true"></span>
          <span class="work__logos">
            <img v-for="h in r.logos" :key="h" :src="logo(h)" alt="" width="40" height="40" loading="lazy" />
          </span>
          <span class="work__info">
            <strong>{{ r.brand }}</strong>
            <span>{{ reelStats(i).slice(0, 2).map(([l, v]) => `${c(v)} ${l.toLowerCase()}`).join(' · ') }}</span>
            <small>{{ r.date }} · <i class="fa-solid fa-play" aria-hidden="true"></i> Ver el reel</small>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/band';
@use './styles/work';
</style>
