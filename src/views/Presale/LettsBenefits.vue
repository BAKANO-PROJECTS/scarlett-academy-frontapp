<script setup lang="ts">
import { computed } from 'vue'
import { SALE_PLANS, trainingFormat, type PlanId } from '@/config/coaching'

const props = defineProps<{ plan?: PlanId }>()
const selected = computed(() => SALE_PLANS.find(item => item.id === props.plan))
</script>

<template>
  <section class="benefits" aria-label="Qué incluye tu plan">
    <p v-if="selected" class="tagline" aria-live="polite"><span aria-hidden="true">👑</span> {{ selected.tagline }}</p>
    <dl>
      <div><dt>Lett’S <em>lift</em></dt><dd>Entrenamiento de fuerza</dd></div>
      <div><dt>Lett’S <em>eat</em></dt><dd>Guía nutricional</dd></div>
      <div v-if="plan !== 'monthly'"><dt>Lett’S <em>talk</em></dt><dd>Comunidad privada en Telegram</dd></div>
    </dl>
    <p class="intro-copy">
      <strong>Lett’S es tu plataforma de entrenamiento personalizado, dirigida por Scarlett Córdova.</strong>
      Elige qué entrenar, cuándo y dónde. Tu rutina evoluciona contigo semana a semana, mes a mes.
    </p>
    <p class="format">{{ trainingFormat }}</p>
    <p v-if="plan === 'annual'" class="calls">Videollamada grupal conmigo cada mes y una individual cada 2 meses.</p>
    <p v-else-if="plan === 'monthly'" class="calls">Reina y Reina VIP incluyen comunidad privada en Telegram.</p>
    <p v-else class="calls">Con Reina VIP también tienes una videollamada grupal mensual con Scarlett.</p>
  </section>
</template>

<style scoped lang="scss">
.benefits {
  margin-block: 1rem;
  color: $letts-piel;
  font: 500 .9rem/1.45 $font-sans;
  text-align: left;
}
dl {
  margin: 0;
  padding: .3rem clamp(.85rem, 3.8vw, 1.25rem);
  border-radius: 1.25rem;
  background: $lpb-crema;
  color: $letts-cacao;
}
dl div {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: .6rem;
  align-items: center;
  padding-block: .55rem;
}
dl div + div { border-top: 1px solid rgba($letts-cacao, .15); }
dt { font-size: clamp(1.15rem, 5.25vw, 1.65rem); font-weight: 800; letter-spacing: -.05em; }
dt em { color: $letts-canela; font-style: italic; }
dd { margin: 0; text-align: right; font-size: clamp(.85rem, 3.7vw, 1rem); font-weight: 720; line-height: 1.25; text-wrap: balance; }
.benefits p { margin: .7rem 0 0; }
.benefits .tagline { margin: 0 0 .6rem; font-weight: 750; font-size: 1.05rem; text-align: center; }
.intro-copy strong, .format { color: white; font-weight: 700; }
.calls { font-size: .85rem; }
</style>
