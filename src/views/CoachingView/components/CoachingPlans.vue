<script setup lang="ts">
/** Los planes de /asesorias, antes de empezar el formulario. */
import { PLAN_COPY } from '@/config/coaching'
import { useCoachingIntake } from '../useCoachingIntake'

const { available, bonusDays, isPresale, deadlineLabel, afterLabel, prices, regular, money, perMonth, startWith } = useCoachingIntake()
</script>

<template>
  <section class="plans section" aria-labelledby="plans-title">
    <h2 id="plans-title" class="display display--md">Elige<br /><span>tu plan.</span></h2>
    <p class="plans__lead">Empieza con un mes, elige tres o seis meses o entrena todo el año con seguimiento individual.</p>
    <div class="plans__list">
      <article v-for="p in PLAN_COPY" :key="p.id" class="plan" :class="{ 'plan--vip': p.id === 'annual', 'plan--off': !available[p.id] }">
        <p class="plan__tag">{{ p.tagline }}</p>
        <h3>{{ p.name }}</h3>
        <p v-if="isPresale(p.id)" class="plan__badge">Precio de preventa · hasta el {{ deadlineLabel }}</p>
        <p class="plan__price"><s v-if="isPresale(p.id) && !bonusDays[p.id]">{{ money(regular[p.id]) }}</s> {{ money(prices[p.id]) }} <small>{{ p.period }}</small></p>
        <p class="plan__month">
          {{ p.id === 'monthly' ? 'Pagas mes a mes' : `Sale a ${perMonth(p.id)} al mes` }}<template v-if="bonusDays[p.id]"> · 7 días extra en tu primer mes</template><template v-else-if="isPresale(p.id)"> · ahorras {{ money(regular[p.id] - prices[p.id]) }}</template>
        </p>
        <p v-if="isPresale(p.id) && !bonusDays[p.id]" class="plan__after">Desde el {{ afterLabel }}: {{ money(regular[p.id]) }} {{ p.period }}</p>
        <p class="plan__for">{{ p.forWho }}</p>
        <ul><li v-for="item in p.includes" :key="item">{{ item }}</li></ul>
        <p v-if="!available[p.id]" class="plan__locked">Precio normal · se abre después de la preventa</p>
        <button v-if="available[p.id]" type="button" class="plan__cta" @click="startWith(p.id)">Quiero el {{ p.name }}</button>
        <button v-else type="button" class="plan__cta plan__cta--off" disabled>Disponible desde el {{ afterLabel }}</button>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';

:is(.plan__cta):focus-visible { outline: 3px solid $ink; outline-offset: 3px; }
:is(.plan--vip .plan__cta):focus-visible { outline-color: $lime; }

/* Planes */
.plans .display span { background: none; -webkit-text-fill-color: currentColor; color: $lpb-amber; }
.plans {
  width: 100%; max-width: none; padding-inline: max(16px, calc((100% - 1200px) / 2)); background: $lpb-aqua; color: $ink;
  &__lead { color: rgba($ink, .7); margin: 1rem 0 2rem; max-width: 50ch; }
  &__list { display: flex; flex-direction: column; gap: 1rem; }
}
.plan {
  display: flex; flex-direction: column; gap: .5rem; background: $lpb-crema; border-radius: 28px; padding: 1.75rem 1.5rem;
  &:nth-child(3) { background: $lpb-celeste; }
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .12em; color: $orange; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.6rem; letter-spacing: -.02em; }
  &__badge { align-self: flex-start; background: $lpb-celeste; color: $lpb-ink; font-family: $display; font-weight: 800; font-size: .68rem; text-transform: uppercase; letter-spacing: .08em; padding: .35rem .75rem; border-radius: 999px; margin-top: .25rem; }
  &__price { font-family: $display; font-weight: 900; font-size: 2.8rem; letter-spacing: -.03em; line-height: 1.1; margin-top: .25rem !important;
    small { font-family: $font-sans; font-weight: 500; font-size: .9rem; } s { font-size: .45em; opacity: .5; margin-right: .2em; } }
  &__month { font-weight: 700; font-size: .92rem; }
  &__after { font-size: .82rem; color: rgba($ink, .6); }
  &__for { color: rgba($ink, .75); }
  ul { list-style: none; padding: 0; margin: .75rem 0 1.5rem; display: flex; flex-direction: column; gap: .55rem; font-size: .92rem; color: rgba($ink, .8);
    li { position: relative; padding-left: 1.5rem; &::before { content: '✓'; position: absolute; left: 0; color: $orange; font-weight: 800; } } }
  &__cta { margin-top: auto; min-height: 54px; border: 0; border-radius: 999px; background: $ink; color: $paper; cursor: pointer;
    font-family: $display; font-weight: 800; font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; &:hover { background: $lpb-green-dark; } }
  &--vip { @include aurora; color: $paper;
    .plan__tag { color: $lime; } .plan__after, .plan__for, ul { color: rgba($paper, .78); } ul li::before { color: $lime; }
    .plan__cta { background: $lpb-aqua; color: $ink; &:hover { background: $lpb-white; } } }
}
.plan--off { opacity: .72; }
.plan__locked { font-size: .82rem; font-weight: 700; color: rgba($ink, .6); }
.plan__cta--off { background: rgba($ink, .12) !important; color: rgba($ink, .55) !important; cursor: not-allowed; }

@media (min-width: 760px) {
  .plans__list { flex-flow: row wrap; align-items: stretch; > * { flex: 1 1 16rem; min-width: 0; } }
}
</style>
