<script setup lang="ts">
/** Hero de /asesorias: se esconde al empezar el formulario. */
import { useCloudinary } from '@/composables/useCloudinary'
import { COACHING_START } from '@/config/coaching'
import { useCoachingIntake } from '../useCoachingIntake'

const { scarlett } = useCloudinary()
const { presalePlans, bonusDays, deadlineLabel, afterLabel, prices, regular, money, startWith } = useCoachingIntake()
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__copy">
      <p class="kicker">Asesorías online con Scarlett Córdova</p>
      <h1 id="hero-title" class="display">Tu plan.<br /><span>Hecho para ti.</span></h1>
      <p class="hero__lead"><template v-if="presalePlans.length">Arrancamos el <strong>{{ COACHING_START }}</strong>. </template>Entrena con mancuernas en casa o con pesas y máquinas en el gimnasio. Responde 7 preguntas y recibe una rutina que te guía en cada serie.</p>
      <a href="#formulario" class="pill" @click.prevent="startWith()">Empezar ahora <span aria-hidden="true">↘</span></a>
      <p v-for="p in presalePlans" :key="p.id" class="hero__presale">
        <strong>Preventa hasta el {{ deadlineLabel }}</strong>
        <template v-if="bonusDays[p.id]">{{ p.name }} por {{ money(prices[p.id]) }} con una semana extra en tu primer mes.</template>
        <template v-else>{{ p.name }} a {{ money(prices[p.id]) }} en lugar de <s>{{ money(regular[p.id]) }}</s>. Desde el {{ afterLabel }} se aplica el precio normal.</template>
      </p>
    </div>
    <figure class="hero__photo">
      <img :src="scarlett('heroine', { w: 900, h: 1125, crop: 'fill', gravity: 'face' })" alt="Scarlett Córdova" width="900" height="1125" fetchpriority="high" />
    </figure>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';

/* Botones */
.pill { @include solid-button; }
.pill { background: $lpb-aqua; color: $ink; box-shadow: 0 14px 34px -14px rgba($lpb-aqua, .55); &:hover:not(:disabled) { background: $lpb-white; } }
:is(.pill):focus-visible { outline: 3px solid $ink; outline-offset: 3px; }
:is(.hero .pill):focus-visible { outline-color: $lime; }

/* Hero */
.hero {
  display: flex; flex-direction: column; gap: 2rem; padding: 2.5rem 16px 3.5rem;
  @include hero-crema;
  &__copy { display: flex; flex-direction: column; gap: 1.1rem; align-items: flex-start; }
  &__lead { font-size: clamp(1.05rem, 3.8vw, 1.3rem); font-weight: 600; max-width: 34ch; }
  .pill { align-self: stretch; }
  &__presale { background: rgba($lpb-aqua, .22); border-radius: 20px; padding: 1rem 1.15rem; font-size: .92rem; color: rgba($ink, .85); max-width: 44ch;
    strong { display: block; color: $lpb-cafe-medio; font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; margin-bottom: .25rem; } s { opacity: .6; } }
  &__photo { margin: 0; align-self: center; width: min(100%, 440px);
    img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 999px 999px 28px 28px; } }
}

@media (min-width: 1000px) {
  .hero { flex-direction: row; align-items: center; justify-content: space-between; min-height: calc(100svh - var(--header-h)); gap: 3rem; padding: 3rem max(16px, calc((100% - 1200px) / 2));
    &__copy { flex: 1 1 55%; } &__photo { flex: 0 1 420px; } .pill { align-self: flex-start; } }
}
@media (prefers-reduced-motion: reduce) { .pill { transition: none; } }
</style>
