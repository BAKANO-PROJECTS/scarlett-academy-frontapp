<script setup lang="ts">
/**
 * /asesorias: hero, planes y formulario por pasos (datos básicos, 7 preguntas, plan y pago).
 * El estado vive en useCoachingIntake y lo comparten todas las secciones.
 */
import { STEP_INSIGHTS } from '@/config/coaching'
import ExitIntent from '@/components/ui/ExitIntent.vue'
import CoachingHero from './components/CoachingHero.vue'
import CoachingPlans from './components/CoachingPlans.vue'
import StepBasics from './components/StepBasics.vue'
import StepQuestions from './components/StepQuestions.vue'
import StepPlan from './components/StepPlan.vue'
import { TOTAL, provideCoachingIntake } from './useCoachingIntake'

const { started, leaving, step, resumed, setFormSection, exitFlow, focusStep } = provideCoachingIntake()
</script>

<template>
  <div class="coaching" :class="{ 'coaching--leaving': leaving }">
    <CoachingHero v-if="!started" />
    <CoachingPlans v-if="!started" />

    <section id="formulario" :ref="setFormSection" class="intake section" :class="{ 'intake--focus': started }" aria-label="Registro de asesoría">
      <button v-if="started && step === 0 && !resumed" type="button" class="intake__exit" @click="exitFlow">← Ver los planes</button>
      <div class="intake__card">
        <div v-if="step <= TOTAL" class="intake__progress">
          <label for="intake-progress">Paso {{ step + 1 }} de {{ TOTAL + 1 }}<span v-if="step === 0"> · Datos y 7 preguntas</span></label>
          <progress id="intake-progress" :max="TOTAL + 1" :value="step + 1" />
        </div>

        <Transition name="insight" mode="out-in">
          <aside :key="`insight-${step}`" class="insight" aria-label="Por qué te lo preguntamos">
            <span class="insight__icon" aria-hidden="true">✦</span>
            <p><strong>Por qué te lo preguntamos.</strong> {{ STEP_INSIGHTS[Math.min(step, STEP_INSIGHTS.length - 1)] }}</p>
          </aside>
        </Transition>

        <Transition name="step" mode="out-in" @after-enter="focusStep">
          <!-- Paso 0: datos básicos -->
          <StepBasics v-if="step === 0" key="datos" />
          <!-- Pasos 1..7: preguntas -->
          <StepQuestions v-else-if="step <= TOTAL" :key="`pregunta-${step}`" />
          <!-- Paso final: plan y pago -->
          <StepPlan v-else key="plan" />
        </Transition>
      </div>
    </section>
    <ExitIntent v-if="!started" :to="'/asesorias?empezar=1'" />
  </div>
</template>

<style scoped lang="scss">
@use './styles/tokens' as *;

.coaching {
  background: $ink; color: $paper; font-family: $font-sans; padding-top: var(--header-h);
  p { line-height: 1.6; margin: 0; }
}
/* Al empezar: lo de arriba se desvanece y el formulario entra subiendo, sin saltos. */
.coaching > :deep(*:not(.intake)) { transition: opacity .24s ease, transform .24s ease; }
.coaching--leaving > :deep(*:not(.intake)) { opacity: 0; transform: translateY(-8px); }
.intake--focus .intake__card { animation: intake-in .55s cubic-bezier(.16, 1, .3, 1) both; }
.intake--focus .intake__exit { animation: intake-in .55s cubic-bezier(.16, 1, .3, 1) .05s both; }
@keyframes intake-in { from { opacity: 0; transform: translateY(28px) scale(.985); } }
@media (prefers-reduced-motion: reduce) { .intake--focus .intake__card, .intake--focus .intake__exit { animation: none; } }
.section { width: min(1200px, 100% - 32px); margin-inline: auto; padding-block: clamp(3.5rem, 9vw, 6.5rem); }

/* Formulario */
.intake {
  scroll-margin-top: var(--header-h);
  &__card { max-width: 680px; margin-inline: auto; background: $paper; color: $ink; border-radius: 28px; padding: 1.75rem 1.25rem 2rem; }
  &__progress { display: flex; flex-direction: column; gap: .5rem; margin-bottom: 1.25rem; font-family: $display; font-weight: 800; font-size: .72rem; text-transform: uppercase; letter-spacing: .1em; color: $orange;
    progress { width: 100%; height: 8px; appearance: none; border: 0; border-radius: 999px; overflow: hidden; background: $cream; accent-color: $orange;
      &::-webkit-progress-bar { background: $cream; } &::-webkit-progress-value { background: $orange; border-radius: 999px; transition: width .3s; } &::-moz-progress-bar { background: $orange; } } }
}

.insight { display: flex; gap: .7rem; align-items: flex-start; background: rgba($lime, .16); color: $ink; border-radius: 16px; padding: .7rem .9rem; margin-bottom: 1rem;
  p { margin: 0; font-size: .85rem; line-height: 1.5; color: rgba($ink, .78); } strong { color: $ink; font-weight: 700; }
  &__icon { flex-shrink: 0; width: 1.6rem; height: 1.6rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: $ink; color: $lime; font-size: .8rem; } }
/* Las clases de la transición caen en la raíz de cada paso, que también lleva el scope de esta vista. */
.step-enter-active { transition: opacity .35s ease, transform .45s $ease-soft; }
.step-leave-active { transition: opacity .16s ease, transform .16s $ease-exit; }
.step-enter-from { opacity: 0; transform: translateY(12px); }
.step-leave-to { opacity: 0; transform: translateY(-6px); }
@media (prefers-reduced-motion: reduce) { .step-enter-from, .step-leave-to { transform: none; } }
.insight-enter-active, .insight-leave-active { transition: opacity .25s ease, transform .3s cubic-bezier(.16, 1, .3, 1); }
.insight-enter-from { opacity: 0; transform: translateY(6px); }
.insight-leave-to { opacity: 0; transform: translateY(-4px); }
@media (prefers-reduced-motion: reduce) { .insight-enter-active, .insight-leave-active { transition: none; } }
.intake--focus { padding-top: 1.25rem; min-height: calc(100svh - var(--header-h)); }
.intake__exit { display: inline-flex; align-items: center; min-height: 44px; margin: 0 auto 1rem; max-width: 680px; width: 100%; background: none; border: 0; padding: 0;
  color: rgba($paper, .75); font-family: $display; font-weight: 800; font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; &:hover { color: $lime; } }

@media (min-width: 760px) {
  .intake__card { padding: 2.25rem 2.5rem; max-width: 780px; }
  .intake__exit { max-width: 780px; }
}
@media (prefers-reduced-motion: reduce) { progress::-webkit-progress-value { transition: none; } }
</style>
