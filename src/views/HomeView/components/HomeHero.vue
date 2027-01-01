<script setup lang="ts">
/** Hero de la home con la foto y el precio de preventa. */
import { RouterLink } from 'vue-router'
import { COACHING_START } from '@/config/coaching'
import { useHomeImage } from '../useHomeImage'
import { useHomePricing } from '../usePricing'

const img = useHomeImage()
const { prices, bonusDays, deadlineLabel, afterLabel, first, sale, money } = useHomePricing()
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__copy">
      <p class="kicker">Lett’s by Scarlett Córdova</p>
      <h1 id="hero-title" class="display">Entrena con Scarlett. <span>A tu ritmo.</span></h1>
      <p v-if="prices.quarterly" class="hero__price">Trimestral · {{ money(prices.quarterly) }} por 3 meses</p>
      <p class="hero__lead">Tu rutina con pesas, <strong>paso a paso</strong>. Entrena con mancuernas en casa o con pesas y máquinas en el gimnasio.</p>
      <div class="hero__actions">
        <RouterLink :to="{ name: 'coaching' }" class="pill">Quiero mi asesoría <span aria-hidden="true">↘</span></RouterLink>
        <a href="#planes" class="pill pill--ghost">Ver planes</a>
      </div>
      <p v-if="sale && first" class="hero__note">
        Arrancamos el <strong>{{ COACHING_START }}</strong>. Preventa desde <strong>{{ money(prices[first]) }}</strong> hasta el {{ deadlineLabel }}. <template v-if="bonusDays.monthly">El primer mes incluye una semana extra.</template><template v-else>Precios normales desde el {{ afterLabel }}.</template>
      </p>
    </div>
    <figure class="hero__photo">
      <img :src="img('warm', 1000, 1250)" alt="Scarlett Córdova sonriendo" width="1000" height="1250" fetchpriority="high" />
      <p v-if="sale && first" class="blob" aria-hidden="true"><strong>{{ money(prices[first]) }}</strong><span>Desde<br />en preventa</span></p>
    </figure>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';

/* Hero */
.hero {
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; gap: 2rem;
  padding: 2.5rem 16px 3.5rem;
  @include hero-crema;
  &__copy { display: flex; flex-direction: column; gap: 1rem; }
  .display { font: 800 clamp(2.5rem, 6vw, 5.5rem)/1.04 $font-sans; text-transform: none; letter-spacing: -.06em; max-width: 12ch; }
  &__price { font-weight: 800; color: $letts-canela; font-size: 1.15rem; }
  &__lead { font-size: clamp(1.05rem, 3.8vw, 1.35rem); font-weight: 600; max-width: 34ch; }
  &__actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: .5rem; > .pill { flex: 1 1 auto; } }
  &__note { font-size: .9rem; color: rgba($ink, .8); strong { color: $ink; } s { opacity: .6; } }
  &__photo {
    position: relative; margin: 0; align-self: center; width: min(100%, 460px);
    img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 999px 999px 28px 28px; }
  }
}
.blob {
  position: absolute; top: 6%; right: -4%;
  width: 7.5rem; height: 7.5rem; border-radius: 58% 42% 55% 45% / 50% 55% 45% 50%;
  background: $lpb-cafe; color: $lpb-aqua; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  transform: rotate(-10deg); box-shadow: 0 12px 30px -12px rgba($lpb-cafe, .6);
  strong { font-family: $display; font-weight: 900; font-size: 1.9rem; line-height: 1; letter-spacing: -.04em; }
  span { font-family: $display; font-weight: 800; font-size: .6rem; text-transform: uppercase; letter-spacing: .08em; line-height: 1.2; margin-top: .2rem; }
}

/* Luz aqua y celeste que se mueve despacio sobre la crema. Solo transform: no repinta. */
.hero { isolation: isolate; }
@media (prefers-reduced-motion: no-preference) {
  .hero::before {
    content: ''; position: absolute; inset: -25%; z-index: -1; pointer-events: none;
    background:
      radial-gradient(35% 28% at 30% 25%, rgba($lpb-aqua, .22), transparent 70%),
      radial-gradient(30% 25% at 72% 35%, rgba($lpb-celeste, .25), transparent 70%);
    animation: aurora-drift 18s ease-in-out infinite alternate;
  }
  @keyframes aurora-drift { to { transform: translate3d(8%, 5%, 0) rotate(8deg) scale(1.1); } }
}

@media (min-width: 1000px) {
  .hero { flex-direction: row; align-items: center; justify-content: space-between; min-height: calc(100svh - var(--header-h)); padding: 3rem max(16px, calc((100% - 1200px) / 2)); gap: 3rem;
    &__copy { flex: 1 1 55%; } &__photo { flex: 0 1 420px; } &__actions > .pill { flex: 0 0 auto; } }
}
</style>
