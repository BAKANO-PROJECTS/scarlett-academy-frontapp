<script setup lang="ts">
import { c, logo, off, reelSrc, usd, usd2 } from './content'
import { useMediaKitData } from './useMediaKitData'
import { useOffer } from './useOfferForm'

// Panel "Tu campaña": paquete, inversión desde, alcance estimado en vivo y el caso real más parecido.
const { data, ago } = useMediaKitData()
const { precal, quoteLines, discounts, minTotal, perView, shown, qty, KPIS, focus, realCase, pick, labelOf } = useOffer()
</script>

<template>
  <aside class="plan-col" aria-labelledby="plan-title">
  <div class="plan">
    <div class="plan__head">
      <p id="plan-title" class="eyebrow">Tu campaña con Scarlett</p>
      <span v-if="data" class="plan__live"><span class="dot" aria-hidden="true"></span>En vivo</span>
    </div>
    <div aria-live="polite">
    <Transition name="case" mode="out-in">
      <p v-if="precal?.agendar" key="ok" class="qual qual--ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Tu propuesta califica para agendar directo con Scarlett</p>
      <ul v-else-if="precal?.pistas.length" key="tips" class="qual qual--tip">
        <li v-for="t in precal.pistas.slice(0, 1)" :key="t"><i class="fa-solid fa-calendar-plus" aria-hidden="true"></i> {{ t }}</li>
      </ul>
    </Transition>
    </div>

    <div class="quote">
      <p class="quote__label">Tu paquete</p>
      <ul class="quote__lines">
        <li v-for="l in quoteLines" :key="l.text"><span>{{ l.text }}</span></li>
        <li v-if="!quoteLines.length"><span>Aún no agregas piezas</span></li>
      </ul>
      <ul v-if="discounts.length" class="deals">
        <li v-for="d in discounts" :key="d.key" :title="d.why"><strong>−{{ off(d.pct) }}</strong><span>{{ d.title }}</span></li>
      </ul>
      <p v-if="minTotal" class="quote__range"><span>Inversión desde</span><strong>{{ usd(minTotal) }}</strong></p>
      <p v-if="perView" class="quote__value">~{{ usd2(perView) }} por reproducción</p>
      <p class="quote__sub"><i class="fa-solid fa-lock" aria-hidden="true"></i> Precio exacto en la reunión con Scarlett.</p>
    </div>

    <p class="plan__big">
      <strong>~{{ c(Math.round(shown.views)) }}</strong>
      <span>reproducciones estimadas{{ qty.reel || qty.tiktok || qty.story ? '' : ' · agrega un reel, una historia o un video de TikTok para verlas' }}</span>
    </p>
    <p v-if="(qty.reel || qty.story) && qty.tiktok" class="plan__tt"><i class="fa-brands fa-instagram" aria-hidden="true"></i> ~{{ c(Math.round(shown.igViews)) }} en Instagram · <i class="fa-brands fa-tiktok" aria-hidden="true"></i> ~{{ c(Math.round(shown.ttViews)) }} en TikTok</p>

    <ul class="kpis">
      <li v-for="k in KPIS" :key="k.key" :class="{ 'is-focus': focus?.metric === k.key }">
        <span v-if="focus?.metric === k.key" class="kpis__tag">{{ focus.tag }}</span>
        <strong>~{{ c(Math.round(k.value)) }}</strong>
        <span>{{ k.label }}</span>
      </li>
    </ul>

    <Transition name="case" mode="out-in">
      <a :key="realCase.r.code" class="case" :href="`https://www.instagram.com/reel/${realCase.r.code}/`" target="_blank" rel="noopener">
        <img :src="reelSrc(realCase.r.code).cover" alt="" width="54" height="96" loading="lazy" />
        <span class="case__body">
          <small>Caso real{{ pick.objetivo ? ` para “${labelOf('objetivo')}”` : '' }}</small>
          <strong>
            <img v-for="h in realCase.r.logos.slice(0, 1)" :key="h" :src="logo(h)" alt="" width="20" height="20" />
            {{ realCase.r.brand }}
          </strong>
          <span>{{ realCase.facts }}</span>
        </span>
        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
      </a>
    </Transition>


    <p class="plan__note">Estimado con la mediana real de sus 12 reels para marcas{{ data ? ` (${ago})` : '' }}; TikTok 50 mil e historias 30 mil vistas, el piso de sus promedios.</p>
  </div>
  </aside>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/plan';
@use './styles/qual';
</style>
