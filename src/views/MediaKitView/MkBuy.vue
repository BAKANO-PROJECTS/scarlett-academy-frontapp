<script setup lang="ts">
import { REELS, c, logo, n } from './content'
import { useMediaKitData } from './useMediaKitData'

// "Una comunidad que compra": comentarios con intención de compra y cifras de sus reels con marcas.
const { data, intent, intentQuotes, brandActs, brandComments, actRate } = useMediaKitData()
</script>

<template>
  <section class="band buy" aria-labelledby="buy-title">
    <p class="eyebrow mk-reveal">Una comunidad que compra</p>
    <h2 id="buy-title" class="mk-reveal">Cuando Scar recomienda, ellas compran</h2>
    <p class="lead mk-reveal">
      Sus seguidoras no la ven como una cuenta más: la siguen para entrenar, comer mejor y verse bien, y confían en lo que ella usa.
      Por eso preguntan dónde comprar, guardan el reel para después y se lo mandan a sus amigas.
    </p>
    <div v-if="intentQuotes.length" class="buy__feed">
      <p class="buy__feed-title mk-reveal"><span class="dot" aria-hidden="true"></span> Lo que escriben en sus reels con marcas · comentarios reales, en vivo</p>
      <ul class="buy__quotes" aria-label="Comentarios reales con intención de compra">
        <li v-for="q in intentQuotes" :key="q.text" class="mk-reveal">
          <a v-if="q.reel" :href="`https://www.instagram.com/reel/${q.code}/`" target="_blank" rel="noopener" class="buy__brand">
            <img v-for="h in q.reel.logos.slice(0, 1)" :key="h" :src="logo(h)" alt="" width="18" height="18" loading="lazy" />
            Reel con {{ q.reel.brand }}
          </a>
          <p>“{{ q.text }}”</p>
        </li>
      </ul>
    </div>

    <ul class="stats buy__stats">
      <li v-if="intent?.intent" class="stat mk-reveal">
        <strong>{{ n(intent.intent) }}</strong>
        <span>comentarios que preguntan el precio, dónde comprar o dicen “corro a comprar”, en sus reels con marcas</span>
        <em class="stat__live">en vivo</em>
      </li>
      <li v-if="brandActs" class="stat mk-reveal">
        <strong>{{ c(brandActs) }}</strong>
        <span>veces que guardaron o compartieron sus reels con marcas: el paso antes de comprar</span>
        <em v-if="data" class="stat__live">en vivo</em>
      </li>
      <li v-if="actRate" class="stat mk-reveal">
        <strong>{{ actRate.toFixed(1).replace('.', ',') }} %</strong>
        <span>de las cuentas que la ven interactúa con ella (últimos 28 días)</span>
        <em class="stat__live">en vivo</em>
      </li>
    </ul>
    <p class="buy__note mk-reveal">
      {{ intent?.analyzed ? `Analizamos ${n(intent.analyzed)} comentarios de sus ${REELS.length} reels con marcas; ` : `${n(brandComments)} comentarios en sus reels con marcas; ` }}los textos se muestran sin nombres.
      Caso Lycan Fitness: su línea de equipo para el gym con el código propio <strong>Scar2026</strong>.
    </p>
  </section>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/band';
@use './styles/stats';
@use './styles/buy';
</style>
