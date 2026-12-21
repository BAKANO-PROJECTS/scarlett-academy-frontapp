<script setup lang="ts">
/** Planes de la home y el reto Método SK como alternativa. */
import PlanChoices from '@/views/Presale/PlanChoices.vue'
import { METHOD_SK, buildMethodEnrollmentUrl } from '@/config/site'
import { useHomeImage } from '../useHomeImage'
import { useHomePricing } from '../usePricing'

const img = useHomeImage()
const { money } = useHomePricing()
</script>

<template>
  <section id="planes" class="band band--light" aria-label="Planes">
    <PlanChoices />
    <div class="wrap">
      <article class="ebook reveal">
        <img :src="img('editorial', 600, 600)" alt="" width="600" height="600" loading="lazy" />
        <div>
          <p class="kicker kicker--lime">¿Prefieres un programa ya armado?</p>
          <h3>Reto {{ METHOD_SK.name }}</h3>
          <p>{{ METHOD_SK.accessMonths }} meses de entrenamiento y nutrición: SK Recomposición o SK Volumen, en casa o gimnasio. {{ money(METHOD_SK.price) }}, un solo pago.</p>
          <a :href="buildMethodEnrollmentUrl('home-planes')" class="text-cta" target="_blank" rel="noopener noreferrer">Ver el reto en metodosk.ec <span aria-hidden="true">↗</span></a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';
@use '../styles/band';
@use '../styles/reveal';

.ebook h3 span { color: $lpb-aqua; }
.ebook {
  display: flex; flex-direction: column; gap: 1.25rem; margin-top: 3rem; background: $ink; color: $paper; border-radius: 28px; padding: 1.25rem;
  img { width: 100%; aspect-ratio: 16 / 10; border-radius: 20px; object-fit: cover; object-position: center 25%; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.1rem; margin: .35rem 0; }
  p:not(.kicker) { color: rgba($paper, .78); font-size: .92rem; }
  .text-cta { margin-top: .5rem; width: fit-content; }
}

@media (min-width: 760px) {
  .ebook { flex-direction: row; align-items: center; img { width: 10rem; height: 10rem; aspect-ratio: auto; flex-shrink: 0; } }
}
</style>
