<script setup lang="ts">
import { trainingBenefits, trainingFormat, type PlanId } from '@/config/coaching'
import { useOffers } from './useOffers'

const benefitIcons: Record<string, string> = {
  'Entrenamiento personalizado': 'fa-dumbbell',
  'Guía nutricional': 'fa-apple-whole',
  'Comunidad privada en Telegram': 'fa-user-group',
  'Videollamada grupal conmigo cada mes': 'fa-video',
  'Videollamada individual conmigo cada 2 meses': 'fa-user',
}

defineProps<{ forRoutine?: boolean }>()
defineEmits<{ choose: [plan: PlanId] }>()
const { status, reload, prices, regular, bonusDays, plans, sale, checkout, track, isPresale, money, perMonth, deadlineLabel, afterLabel, year, launched } = useOffers()
</script>

<template>
  <section id="precios" class="choices" aria-labelledby="compare-title" tabindex="-1">
    <h2 id="compare-title">{{ forRoutine ? 'Entra a' : 'Compara los' }} <em>{{ forRoutine ? 'Lett’s.' : 'planes.' }}</em></h2>
    <p class="cutoff"><strong>Todos los planes con Scarlett Córdova</strong><br>{{ trainingBenefits }} {{ trainingFormat }}</p>
    <template v-if="status === 'ready' && plans.length">
      <p v-if="sale" class="cutoff">
        <strong>La preventa termina el {{ deadlineLabel }} de {{ year }} a las 23:59</strong> (hora de Ecuador continental).
        Desde el {{ afterLabel }} se aplican los precios normales a las nuevas compras.
      </p>
      <p v-else class="cutoff">Precios regulares. Elige cuánto tiempo quieres entrenar conmigo.</p>
      <div class="options letts-change">
        <article v-for="plan in plans" :key="plan.id" :class="{ best: plan.id === 'quarterly' }">
          <div class="plan-heading">
            <i class="fa-solid fa-crown" aria-hidden="true"></i>
            <h3>{{ plan.benefit }}</h3>
            <span class="duration">· {{ plan.duration }}</span>
            <strong class="total">· {{ money(prices[plan.id]) }}</strong>
          </div>
          <p class="tagline">{{ plan.tagline }}</p>
          <ul class="benefits-list">
            <li v-for="item in plan.includes" :key="item">
              <i class="fa-solid" :class="benefitIcons[item] ?? 'fa-check'" aria-hidden="true"></i>
              <span>{{ item }}</span>
            </li>
          </ul>
          <p v-if="bonusDays[plan.id]" class="next"><strong>1 semana extra de regalo</strong></p>
          <p v-else-if="isPresale(plan.id)" class="next">Ahorras <strong>{{ money(regular[plan.id] - prices[plan.id]) }}</strong> · Regular {{ money(regular[plan.id]) }}</p>
          <p v-else class="next">Precio regular</p>
          <p v-if="bonusDays[plan.id]" class="monthly">{{ launched ? 'Tu plan empieza al confirmar el pago.' : 'Tu tiempo cuenta desde el 11 de enero.' }}</p>
          <p v-else class="monthly">Equivale a {{ perMonth(plan.id) }} al mes</p>
          <button v-if="forRoutine" type="button" class="choose" @click="track(plan.id); $emit('choose', plan.id)">
            Comprar {{ plan.benefit }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
          <RouterLink v-else :to="checkout(plan.id)"
            class="choose" :data-plan="plan.id" @click="track(plan.id)">
            Elegir {{ plan.benefit }} <i aria-hidden="true" class="fa-solid fa-arrow-right"></i>
          </RouterLink>
        </article>
      </div>
      <p class="fine">Renovación automática · <strong>Cancela cuando quieras.</strong></p>
    </template>
    <div v-else-if="status === 'loading'" class="options" role="status" aria-label="Consultando los planes">
      <div v-for="n in 3" :key="n" class="placeholder"></div>
    </div>
    <p v-else class="cutoff" role="alert">No pudimos consultar los planes. <button @click="reload">Reintentar</button></p>
  </section>
</template>

<style scoped lang="scss">
.choices {
  --deep: #{ $letts-canela };
  width: min(1200px, 100% - 2.5rem);
  margin-inline: auto;
  padding: clamp(2rem, 5vw, 4rem) 0;
  color: $lpb-cafe;
  font-family: $font-sans;
  text-align: center;
  scroll-margin-top: .5rem;
  h2 { font: 800 clamp(2.15rem, 4.1vw, 3.7rem)/1.08 $font-sans; letter-spacing: -.045em; }
  em { color: var(--deep); }
  button { min-height: 44px; }
  .cutoff button { text-decoration: underline; }
}
.cutoff, .fine { max-width: 70ch; margin: 1rem auto 0; line-height: 1.55; text-wrap: pretty; }
.cutoff { font-size: clamp(.95rem, 1.3vw, 1.06rem); }
.fine { font-size: .88rem; }
.options { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 1.6rem; }
article, .placeholder {
  flex: 1 1 14.5rem;
  min-width: 0;
  border-radius: 1.6rem;
  background: white;
  border: 1px solid rgba($lpb-cafe,.18);
}
.placeholder { min-height: 22rem; opacity: .65; }
article {
  transition: border-color .2s, box-shadow .24s, translate .26s var(--letts-ease);
  padding: clamp(1.15rem, 2vw, 1.8rem);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  h3 { font: 800 1.1rem/1.25 $font-sans; letter-spacing: -.035em; text-transform: uppercase; }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  article:is(:hover, :focus-within) { translate: 0 -3px; box-shadow: 0 10px 25px rgba($letts-cacao, .09); }
}
.plan-heading {
  display: flex; align-items: baseline; flex-wrap: wrap; gap: .2rem .35rem;
  font: 650 .92rem/1.35 $font-sans;
  .fa-crown { font-size: 1.12rem; color: var(--deep); margin-right: .1rem; }
  .duration, .total { white-space: nowrap; }
  .total { font-size: 1.1rem; font-weight: 800; }
}
.tagline { margin-top: 1rem; font-size: 1.1rem; line-height: 1.3; font-weight: 750; color: var(--deep); }
.benefits-list {
  list-style: none; margin: .85rem 0 1.2rem; padding: 0; display: grid; gap: .55rem;
  font-size: .95rem; line-height: 1.4;
  li { display: flex; align-items: center; gap: .7rem; }
  i {
    display: grid; place-items: center; flex: none;
    width: 1.8rem; height: 1.8rem; border-radius: 50%;
    background: rgba($letts-canela, .09); color: var(--deep); font-size: .83rem;
  }
  span { text-wrap: pretty; }
}
.next, .monthly { font-size: .85rem; line-height: 1.45; }
.next { margin-top: auto; }
.monthly { margin-bottom: 1.15rem; }
.choose {
  width: 100%; min-height: 50px; border-radius: 2rem; border: 1px solid currentColor;
  display: flex; align-items: center; justify-content: center; gap: .8rem; font-weight: 750;
  @media (prefers-reduced-motion: no-preference) {
    transition: scale .14s, background-color .18s, color .18s;
    i { transition: translate .2s ease-out; }
    &:active { scale: .97; }
    &:is(:hover, :focus-visible) i { translate: 4px; }
  }
  &:focus-visible { outline: 3px solid var(--deep); outline-offset: 4px; }
}
.best {
  background: $letts-piel;
  border: 2px solid var(--deep);
  .benefits-list i { background: rgba(white, .55); color: $lpb-cafe; }
  .choose { background: $lpb-cafe; color: white; border-color: $lpb-cafe; }
}
@media (hover:hover) { article .choose:hover { background: var(--deep); color: white; } }
@media (min-width: 760px) {
  article { flex-basis: 19rem; }
  .options { align-items: flex-start; }
}
</style>
