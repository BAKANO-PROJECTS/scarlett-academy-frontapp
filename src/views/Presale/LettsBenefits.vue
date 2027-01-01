<script setup lang="ts">
import { trainingFormat, type PlanId } from '@/config/coaching'

defineProps<{ plan?: PlanId }>()
</script>

<template>
  <section class="benefits" aria-label="Qué incluye tu plan">
    <dl>
      <div><dt>Lett’S <em>lift</em></dt><dd>Entrenamiento de fuerza</dd></div>
      <div><dt>Lett’S <em>eat</em></dt><dd>Guía nutricional</dd></div>
      <div><dt>Lett’S <em>talk</em></dt><dd>Acceso a comunidad privada de mujeres poderosas</dd></div>
    </dl>
    <p class="intro-copy">
      <strong>Lett’S es tu plataforma de entrenamiento personalizado, dirigida por Scarlett Córdova.</strong>
      Elige qué entrenar, cuándo y dónde. Tu rutina evoluciona contigo semana a semana, mes a mes.
    </p>
    <p class="format">{{ trainingFormat }}</p>
    <p v-if="plan === 'annual'" class="calls">
      Tu plan incluye una videollamada grupal mensual con Scarlett y una individual cada dos meses.
    </p>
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
.intro-copy strong, .format { color: white; font-weight: 700; }
.calls { font-size: .85rem; }
</style>
