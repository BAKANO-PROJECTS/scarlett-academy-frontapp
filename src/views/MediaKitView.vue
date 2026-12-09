<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { BRANDS, REELS, STATIC, c, logo, n, reelSrc } from './MediaKitView/content'
import { provideMediaKitData } from './MediaKitView/useMediaKitData'
import { provideOffer } from './MediaKitView/useOfferForm'
import { useStageScene } from './MediaKitView/useStageScene'
import { goColaborar } from './MediaKitView/colaborar'
import MkBar from './MediaKitView/MkBar.vue'
import MkLive from './MediaKitView/MkLive.vue'
import MkAudience from './MediaKitView/MkAudience.vue'
import MkBuy from './MediaKitView/MkBuy.vue'
import MkWork from './MediaKitView/MkWork.vue'
import MkProof from './MediaKitView/MkProof.vue'
import MkOffer from './MediaKitView/MkOffer.vue'

// Media kit de Scarlett: escena 3D con sus reels de marca, cifras en vivo y cotizador para marcas.
const mk = provideMediaKitData()
const offer = provideOffer(mk)
const { followers, reelStats, loadData } = mk

const root = ref<HTMLElement>()
const stage = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const intro = ref<HTMLElement>()
const card = ref<HTMLElement>()
const { active, paused, motion, togglePause, mountScene, disposeScene } = useStageScene({ root, stage, canvas, intro, card })

let tick = 0

onMounted(async () => {
  loadData()
  offer.loadTarifas()
  window.addEventListener('message', offer.onWidgetMessage)
  tick = window.setInterval(() => { mk.now.value = Date.now(); if (Date.now() % 600000 < 30000) loadData() }, 30000)
  await mountScene()
})

onBeforeUnmount(() => {
  window.clearInterval(tick)
  window.removeEventListener('message', offer.onWidgetMessage)
  disposeScene()
})
</script>

<template>
  <div ref="root" class="mk" :class="{ 'mk--static': !motion, 'mk--paused': paused }">
    <MkBar :motion="motion" :paused="paused" @colaborar="goColaborar($event, offer)" @pause="togglePause" />

    <!-- Escena 3D: túnel → sala → reels, todo con el scroll -->
    <section v-if="motion" ref="stage" class="stage" aria-label="Reels destacados">
      <canvas ref="canvas" class="stage__canvas" aria-hidden="true"></canvas>

      <div ref="intro" class="stage__intro">
        <p class="eyebrow">Media kit · 2026</p>
        <h1>Scarlett<br />Córdova</h1>
        <p class="stage__sub">Entrenadora certificada · fitness, salud y belleza · Ecuador</p>
        <p class="stage__count">
          <strong>{{ c(followers) }}</strong> en Instagram · <strong>{{ c(STATIC.tiktokFollowers) }}</strong> en TikTok
        </p>
        <p class="stage__hint"><i class="fa-solid fa-arrow-down" aria-hidden="true"></i> Desliza para entrar</p>
      </div>

      <article v-if="active >= 0" ref="card" class="reel">
        <p class="reel__n">{{ String(active + 1).padStart(2, '0') }} / {{ REELS.length }} · {{ REELS[active]!.date }}</p>
        <div class="reel__logos">
          <img v-for="h in REELS[active]!.logos" :key="h" :src="logo(h)" :alt="BRANDS[h]?.name" width="44" height="44" />
        </div>
        <h2 class="reel__brand">{{ REELS[active]!.brand }}</h2>
        <p class="reel__line">{{ REELS[active]!.line }}</p>
        <dl class="reel__stats">
          <div v-for="[label, value] in reelStats(active)" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ n(value) }}</dd>
          </div>
        </dl>
        <a class="reel__link" :href="`https://www.instagram.com/reel/${REELS[active]!.code}/`" target="_blank" rel="noopener">
          Ver el reel <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      </article>
      <article v-else ref="card" class="reel" aria-hidden="true"></article>
    </section>

    <!-- Sin animación: los mismos reels en una grilla -->
    <section v-else class="still">
      <p class="eyebrow">Media kit · 2026</p>
      <h1>Scarlett Córdova</h1>
      <p class="stage__sub">Entrenadora certificada · fitness, salud y belleza · Ecuador</p>
      <ul class="still__grid">
        <li v-for="(r, i) in REELS" :key="r.code">
          <a :href="`https://www.instagram.com/reel/${r.code}/`" target="_blank" rel="noopener">
            <img :src="reelSrc(r.code).cover" :alt="`Reel para ${r.brand}`" width="480" height="853" loading="lazy" />
            <strong>{{ r.brand }}</strong>
            <span>{{ reelStats(i).map(([l, v]) => `${c(v)} ${l.toLowerCase()}`).join(' · ') }}</span>
          </a>
        </li>
      </ul>
    </section>

    <div class="mk-after">
      <MkLive />
      <MkAudience />
      <MkBuy />
      <MkWork />
      <MkProof />
      <MkOffer />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use './MediaKitView/styles/eyebrow';
@use './MediaKitView/styles/root';
@use './MediaKitView/styles/stage';
</style>
