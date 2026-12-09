<script setup lang="ts">
/** Planes de la home y el reto Método SK como alternativa. */
import { RouterLink } from 'vue-router'
import { METHOD_SK, buildMethodEnrollmentUrl } from '@/config/site'
import { useHomeImage } from '../useHomeImage'
import { useHomePricing } from '../usePricing'

const img = useHomeImage()
const { price, deadline, annualIsPresale, money } = useHomePricing()
</script>

<template>
  <section id="planes" class="band band--light" aria-labelledby="planes-title">
    <div class="wrap">
      <h2 id="planes-title" class="display display--md">Elige<br /><span>tu plan.</span></h2>
      <p class="band__lead">Mensual para probar, semestral para avanzar, anual para tener a Scarlett cerca.</p>
      <div class="plans">
        <article class="plan reveal">
          <h3>Mensual</h3>
          <p class="plan__price">{{ money(price.monthly) }} <small>/ mes</small></p>
          <p>El contenido se desbloquea mes a mes, con un premio por cada etapa que cumples.</p>
          <p class="plan__locked">Precio normal · se abre después de la preventa</p>
        </article>
        <article class="plan reveal">
          <h3>Semestral</h3>
          <p class="plan__price">{{ money(price.semester) }} <small>/ 6 meses</small></p>
          <p>Todo el contenido desde el día 1 y reunión grupal con Scarlett todos los meses.</p>
          <p class="plan__locked">Precio normal · se abre después de la preventa</p>
        </article>
        <article class="plan plan--vip reveal">
          <p v-if="annualIsPresale" class="plan__badge">Preventa hasta el {{ deadline }}</p>
          <h3>Anual VIP</h3>
          <p class="plan__price"><s v-if="annualIsPresale">{{ money(price.annualRegular) }}</s> {{ money(price.annual) }} <small>/ año</small></p>
          <p>Reunión personal con Scarlett cada 2 meses, acceso directo a ella y entrada gratis a sus eventos.</p>
          <p v-if="annualIsPresale" class="plan__save">Ahorras {{ money(price.annualRegular - price.annual) }} · única opción abierta ahora</p>
          <RouterLink :to="{ name: 'presale' }" class="pill">Asegurar mi preventa <span aria-hidden="true">↘</span></RouterLink>
        </article>
      </div>
      <RouterLink :to="{ name: 'coaching' }" class="text-cta">Comparar los planes completos <span aria-hidden="true">→</span></RouterLink>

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
.plan__locked { margin-top: auto; font-size: .82rem; font-weight: 700; color: rgba($ink, .72) !important; }
.plan__save { font-weight: 700; color: $lime !important; }
.ebook {
  display: flex; flex-direction: column; gap: 1.25rem; margin-top: 3rem; background: $ink; color: $paper; border-radius: 28px; padding: 1.25rem;
  img { width: 100%; aspect-ratio: 16 / 10; border-radius: 20px; object-fit: cover; object-position: center 25%; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.1rem; margin: .35rem 0; }
  p:not(.kicker) { color: rgba($paper, .78); font-size: .92rem; }
  .text-cta { margin-top: .5rem; width: fit-content; }
}

.plans { display: flex; flex-direction: column; gap: 1rem; }
.plan {
  display: flex; flex-direction: column; gap: .75rem; background: $lpb-crema; border-radius: 28px; padding: 1.75rem;
  &:nth-child(2) { background: $lpb-celeste; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.4rem; }
  p { color: rgba($ink, .75); }
  &__price { font-family: $display; font-weight: 900; font-size: 2.6rem; letter-spacing: -.03em; color: $ink !important; small { font-family: $font-sans; font-weight: 500; font-size: .9rem; } s { font-size: .5em; opacity: .5; } }
  .pill { margin-top: auto; align-self: stretch; }
  &--vip { @include aurora; color: $paper; p { color: rgba($paper, .8); } .plan__price { color: $paper !important; } }
  &__badge { align-self: flex-start; background: $lpb-celeste; color: $lpb-ink !important; font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .08em; padding: .35rem .75rem; border-radius: 999px; }
}

@media (min-width: 760px) {
  .plans { flex-direction: row; align-items: stretch; > * { flex: 1 1 0; } }
  .ebook { flex-direction: row; align-items: center; img { width: 10rem; height: 10rem; aspect-ratio: auto; flex-shrink: 0; } }
}
</style>
