<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { PendingIntake } from '@/services/coachingService'
import { provideCoachingIntake } from './useCoachingIntake'
import StepBasics from './components/StepBasics.vue'
import StepQuestions from './components/StepQuestions.vue'
import { trainingService, type TrainingData } from '@/services/trainingService'
import { vSoftResize } from '@/composables/softResize'

const props = defineProps<{ profile: PendingIntake }>()
const { step, total, completed, setFormSection } = provideCoachingIntake(props.profile)
const direction = ref(1)
watch(step, (current, previous) => { direction.value = current > previous ? 1 : -1 })
const titles = ['Tus datos', 'Objetivo y nivel', 'Tu semana', 'Tu salud', 'Última pregunta']
const plan = ref<TrainingData['plan']>()
const done = ref<HTMLElement>()
watch(completed, async () => {
  await nextTick()
  done.value?.focus()
  try { plan.value = (await trainingService.plan()).data.data.plan }
  catch { plan.value = null }
})
</script>

<template>
  <div v-if="completed" class="done letts-change" role="status">
    <p>Cuestionario enviado</p>
    <h1 ref="done" tabindex="-1">{{ plan?.status === 'active' ? '¡Tu rutina está lista!' : '¡Gracias por tus respuestas!' }}</h1>
    <template v-if="plan?.status === 'active'">
      <p>{{ plan.title }} · 4 semanas</p>
      <RouterLink :to="{ name: 'training-plan' }">Ver mi rutina <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
    </template>
    <p v-else-if="plan?.status === 'review'">Scarlett revisará tus respuestas antes de que empieces. Podrás consultar el estado en Mi asesoría.</p>
    <p v-else>Consulta el estado de tu rutina en Mi asesoría.</p>
    <RouterLink to="/app">Ir a Mi asesoría <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
  </div>
  <div v-else :ref="setFormSection" class="paid-form">
    <div class="progress-info"><span :key="step" class="letts-change">{{ titles[step] }}</span><span>Paso {{ step + 1 }} de {{ total + 1 }}</span></div>
    <p v-if="step === 0 && profile.routine?.completedFirst">Ya hiciste tu primera serie. Ahora completa tus datos para ajustar tu plan de cuatro semanas.</p>
    <div class="progress-track" role="progressbar" :aria-valuenow="step + 1" :aria-valuemin="0" :aria-valuemax="total + 1" aria-label="Progreso del cuestionario">
      <span :style="{ transform: 'scaleX(' + (step + 1) / (total + 1) + ')' }"></span>
    </div>
    <div v-soft-resize="step">
      <div :key="step" class="page-step" :style="{ '--direction': direction }">
        <StepBasics v-if="step === 0" />
        <StepQuestions v-else />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.done { display: flex; flex-direction: column; align-items: flex-start; gap: 1.2rem; }
.done h1 { font: 800 clamp(2rem, 5vw, 3.6rem)/1.05 $font-sans; letter-spacing: -.04em; }
.done a { padding: .9rem 1.4rem; border-radius: 2rem; color: white; background: $lpb-cafe; font-weight: 700; }
p { line-height: 1.55; }
.done a + a { background: transparent; color: $letts-cacao; padding-inline: 0; }
.progress-info { display: flex; justify-content: space-between; font-size: .88rem; color: $letts-canela; font-weight: 700; }
.progress-track {
  height: 8px; border-radius: 10px; overflow: hidden; background: $letts-piel; margin-block: .65rem 1.5rem;
  span { display: block; height: 100%; background: $letts-cacao; transform-origin: left; transition: transform .38s var(--letts-ease); }
}
@media (prefers-reduced-motion: no-preference) {
  .page-step { animation: step-in .32s var(--letts-ease); }
}
@keyframes step-in { from { opacity: .5; translate: calc(var(--direction) * 12px) 0; } }
.paid-form {
  scroll-margin-top: 84px;
  :deep(h2), :deep(.question__title) { font: 800 clamp(1.4rem, 5vw, 2rem)/1.15 $font-sans; text-transform: none; letter-spacing: -.04em; }
  :deep(.field-row) { display: grid; grid-template-columns: .8fr 1.1fr 1fr; gap: .45rem; }
  :deep(.field-row input) { padding-inline: .6rem; }
  :deep(.field-row label) { font-size: clamp(.7rem, 2.9vw, .89rem); white-space: nowrap; }
  :deep(.solid-link) { padding-inline: 1rem; font: 700 1rem $font-sans; text-transform: none; letter-spacing: 0; }
  :deep(.options) { gap: .5rem; }
  :deep(.question + .question) { margin-top: .25rem; }
  :deep(.question legend) { margin-bottom: .75rem; }
  :deep(.goal), :deep(.experience) { display: grid; grid-template-columns: 1fr 1fr; }
  :deep(.experience .option:last-of-type) { grid-column: 1 / -1; }
  :deep(.goal .option), :deep(.experience .option) { padding-inline: .7rem; font-size: .88rem; }
  :deep(.goal .option::after), :deep(.experience .option::after) { display: none; }
  :deep(.option) { background: white; border: 1px solid $letts-polvo; min-height: 48px; padding: .7rem .85rem; font-size: .94rem; border-radius: 14px; }
  @media (prefers-reduced-motion: no-preference) {
    :deep(.option:active) { scale: .98; }
  }
  :deep(.option::after) { transition: background-color .18s, box-shadow .18s, border-color .18s; }
  :deep(input:checked + .option) { background: $letts-cacao; border-color: $letts-cacao; }
  :deep(.option::after) { content: ''; width: 17px; height: 17px; flex: none; border: 1px solid $letts-polvo; border-radius: 50%; }
  :deep(.conditions .option::after) { border-radius: 4px; }
  :deep(input:checked + .option::after) { background: $letts-piel; box-shadow: inset 0 0 0 3px $letts-cacao; border-color: $letts-piel; }
  :deep(.days) { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
  :deep(.days .option) { animation: letts-enter .22s var(--letts-ease); }
  :deep(.days .option) { justify-content: center; padding-inline: .2rem; font-size: .87rem; }
  :deep(.days .option::after) { display: none; }
  :deep(summary) { cursor: pointer; font-weight: 700; padding-block: .65rem; }
  :deep(details .field) { margin-top: 1rem; }
  @media (min-width: 600px) {
    :deep(.options:not(.days)) { display: grid; grid-template-columns: 1fr 1fr; }
    :deep(.field-row) { gap: 1rem; }
  }
}
</style>
