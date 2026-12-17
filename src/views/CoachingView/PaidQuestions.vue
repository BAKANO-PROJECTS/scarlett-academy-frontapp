<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { PendingIntake } from '@/services/coachingService'
import { provideCoachingIntake, TOTAL } from './useCoachingIntake'
import StepBasics from './components/StepBasics.vue'
import StepQuestions from './components/StepQuestions.vue'
import OpeningNotice from './OpeningNotice.vue'

const props = defineProps<{ profile: PendingIntake }>()
const { step, completed, setFormSection } = provideCoachingIntake(props.profile)
const done = ref<HTMLElement>()
watch(completed, async () => {
  await nextTick()
  done.value?.focus()
})
</script>

<template>
  <div v-if="completed" class="done" role="status">
    <p>Cuestionario enviado</p>
    <h1 ref="done" tabindex="-1">¡Ya estás dentro de la plataforma!</h1>
    <OpeningNotice />
    <RouterLink to="/app">Ir a Mi asesoría <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
  </div>
  <div v-else :ref="setFormSection" class="paid-form">
    <p>Tu asesoría ya está activa · Paso {{ step + 1 }} de {{ TOTAL + 1 }}</p>
    <progress :value="step + 1" :max="TOTAL + 1" aria-label="Progreso del cuestionario"></progress>
    <StepBasics v-if="step === 0" />
    <StepQuestions v-else :key="step" />
  </div>
</template>

<style scoped lang="scss">
.done { display: flex; flex-direction: column; align-items: flex-start; gap: 1.2rem; }
.done h1 { font: 600 clamp(2rem, 5vw, 3.6rem)/1.05 $font-display; letter-spacing: -.04em; }
.done a { padding: .9rem 1.4rem; border-radius: 2rem; color: white; background: $lpb-cafe; font-weight: 700; }
p { font-size: .88rem; font-weight: 700; }
progress { width: 100%; accent-color: $lpb-cafe; margin-block: .5rem 1.2rem; }
.paid-form :deep(.solid-link) { padding-inline: 1rem; font-size: .8rem; }
</style>
