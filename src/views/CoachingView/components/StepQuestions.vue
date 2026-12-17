<script setup lang="ts">
/** Pasos 1..7 del formulario: las preguntas del grupo del paso actual. */
import { TOTAL, useCoachingIntake } from '../useCoachingIntake'

const { paidFlow, step, questionGroup, answers, needsInjury, isPostpartum, error, sending, setHeading, goTo, onStepSubmit } = useCoachingIntake()

function toggleCondition(id: string, checked: boolean) {
  if (id === 'none') answers.conditions = checked ? ['none'] : []
  else answers.conditions = checked
    ? [...answers.conditions.filter((c) => c !== 'none'), id]
    : answers.conditions.filter((c) => c !== id)
}
</script>

<template>
  <form class="intake__form" @submit.prevent="onStepSubmit">
    <fieldset v-for="(q, qi) in questionGroup" :key="q.key" class="question">
      <legend>
        <span :ref="qi === 0 ? setHeading : undefined" tabindex="-1" class="question__title">{{ q.title }}</span>
        <span class="question__hint">{{ q.hint }}</span>
      </legend>
      <div class="options">
        <template v-for="o in q.options" :key="o.id">
          <input
            v-if="q.multiple"
            :id="`${q.key}-${o.id}`" type="checkbox" class="visually-hidden" :name="q.key" :value="o.id"
            :checked="answers.conditions.includes(o.id)"
            @change="toggleCondition(o.id, ($event.target as HTMLInputElement).checked)"
          />
          <input
            v-else
            :id="`${q.key}-${o.id}`" v-model="(answers as Record<string, unknown>)[q.key]" type="radio" class="visually-hidden"
            :name="q.key" :value="o.id" required
          />
          <label :for="`${q.key}-${o.id}`" class="option">{{ o.label }}</label>
        </template>
      </div>
    </fieldset>

    <template v-if="step === 5">
      <div v-if="answers.conditions.includes('other')" class="field">
        <label for="f-other">¿Cuál?</label>
        <input id="f-other" v-model.trim="answers.otherCondition" name="otherCondition" required maxlength="300" />
      </div>
      <div v-if="needsInjury" class="field">
        <label for="f-injury">Describe tu lesión en pocas palabras</label>
        <textarea id="f-injury" v-model.trim="answers.injuryDescription" name="injuryDescription" rows="3" required maxlength="500" aria-describedby="f-injury-hint" />
        <small id="f-injury-hint">Scarlett la revisa antes de enviarte tu plan.</small>
      </div>
      <div v-if="isPostpartum" class="notice" role="note">
        <p>Para embarazo o postparto necesitamos la autorización de tu médico. Scarlett te la pedirá antes de enviarte tu plan.</p>
        <input id="f-medical" v-model="answers.hasMedicalAuthorization" type="checkbox" name="hasMedicalAuthorization" />
        <label for="f-medical">Ya tengo la autorización médica</label>
      </div>
    </template>

    <p v-if="error" class="intake__error" role="alert">{{ error }}</p>
    <div class="intake__actions">
      <button type="button" class="ghost-link" @click="goTo(step - 1)">← Atrás</button>
      <button type="submit" class="solid-link" :disabled="sending">
        {{ step < TOTAL ? 'Siguiente' : sending ? 'Guardando…' : paidFlow ? 'Enviar respuestas' : 'Ver mi plan' }} <span aria-hidden="true">→</span>
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/form';
@use '../styles/fields';
@use '../styles/options';

.notice { background: rgba($orange, .1); border-radius: 18px; padding: 1rem 1.1rem; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem;
  p { flex-basis: 100%; font-size: .92rem; margin: 0 0 .25rem; }
  input { width: 24px; height: 24px; accent-color: $ink; }
  label { font-size: .95rem; padding-block: .5rem; } }
</style>
