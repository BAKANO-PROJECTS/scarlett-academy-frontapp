<script setup lang="ts">
/** Pasos 1..7 del formulario: las preguntas del grupo del paso actual. */
import { QUESTIONS, type Question } from '@/config/coaching'
import AppSelect from '@/components/ui/AppSelect.vue'
import { smoothToggle } from '@/composables/useSmoothDetails'
import { useCoachingIntake } from '../useCoachingIntake'

const { paidFlow, total, step, questionGroup, answers, needsInjury, isPostpartum, error, sending, setHeading, goTo, onStepSubmit } = useCoachingIntake()

const days = [
  { id: '2', label: '2' }, { id: '3', label: '3' }, { id: '4', label: '4' }, { id: '5+', label: '5' },
]
function availableDays(place: string) {
  return days.slice(0, place === 'gym' ? 4 : place === 'home_none' ? 2 : 3)
}

function choices(q: Question) {
  if (!paidFlow) return q.options
  if (q.key === 'place') return [
    { id: 'gym', label: 'Gimnasio' }, { id: 'home_equipment', label: 'Casa con mancuernas y bandas' },
    { id: 'home_none', label: 'Casa sin equipo' },
  ]
  if (q.key === 'days') return availableDays(answers.place)
  if (q.key === 'goal') return [
    { id: 'fat_loss', label: 'Bajar grasa' }, { id: 'muscle', label: 'Ganar músculo' },
    { id: 'both', label: 'Bajar grasa y ganar músculo' }, { id: 'strength', label: 'Ganar fuerza' },
  ]
  if (q.key === 'experience') return [
    { id: 'never', label: 'Nunca he usado pesas' }, { id: 'cardio_only', label: 'Solo cardio, baile o clases' },
    { id: 'under_6m', label: 'Menos de 6 meses' }, { id: '6m_2y', label: 'De 6 meses a 2 años' },
    { id: 'over_2y', label: 'Más de 2 años' },
  ]
  return q.options
}

function toggleCondition(id: string, checked: boolean) {
  if (id === 'none') answers.conditions = checked ? ['none'] : []
  else answers.conditions = checked
    ? [...answers.conditions.filter((c) => c !== 'none'), id]
    : answers.conditions.filter((c) => c !== id)
}
</script>

<template>
  <form class="intake__form" novalidate @submit.prevent="onStepSubmit">
    <fieldset v-for="(q, qi) in questionGroup" :key="q.key" class="question">
      <legend>
        <span :ref="qi === 0 ? setHeading : undefined" tabindex="-1" class="question__title">{{ q.title }}</span>
        <span v-if="!paidFlow || q.multiple" class="question__hint">{{ q.hint }}</span>
      </legend>
      <div class="options" :class="q.key">
        <template v-for="o in choices(q)" :key="o.id">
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
            @change="q.key === 'place' && paidFlow && !availableDays(o.id).some(d => d.id === answers.days) ? answers.days = '' : undefined"
          />
          <label :for="`${q.key}-${o.id}`" class="option">{{ o.label }}</label>
        </template>
      </div>
    </fieldset>

    <template v-if="questionGroup.some(q => q.key === 'conditions')">
      <p v-if="paidFlow && (needsInjury || isPostpartum)" class="letts-change">Scarlett revisará tu rutina antes de que empieces.</p>
      <div v-if="answers.conditions.includes('other')" class="field letts-change">
        <label for="f-other">¿Cuál?</label>
        <input id="f-other" v-model.trim="answers.otherCondition" name="otherCondition" required maxlength="300" />
      </div>
      <div v-if="needsInjury" class="field letts-change">
        <label for="f-injury">Describe tu lesión en pocas palabras</label>
        <textarea id="f-injury" v-model.trim="answers.injuryDescription" name="injuryDescription" rows="3" required maxlength="500" aria-describedby="f-injury-hint" />
        <small id="f-injury-hint">Scarlett la revisa antes de enviarte tu plan.</small>
      </div>
      <div v-if="isPostpartum" class="notice letts-change" role="note">
        <p>Para embarazo o postparto necesitamos la autorización de tu médico. Scarlett te la pedirá antes de enviarte tu plan.</p>
        <input id="f-medical" v-model="answers.hasMedicalAuthorization" type="checkbox" name="hasMedicalAuthorization" />
        <label for="f-medical">Ya tengo la autorización médica</label>
      </div>
    </template>

    <details v-if="paidFlow && step === total">
      <summary @click="smoothToggle">Cuéntame un poco más (opcional)</summary>
      <div v-for="q in [QUESTIONS[1]![0]!, QUESTIONS[5]![0]!]" :key="q.key" class="field">
        <label :for="q.key">{{ q.title }}</label>
        <AppSelect :id="q.key" :model-value="String(answers[q.key])"
          :options="q.options.map(o => ({ value: o.id, label: o.label }))"
          @update:model-value="(answers as Record<string, unknown>)[q.key] = $event" />
      </div>
    </details>
    <p v-if="error" class="intake__error letts-change" role="alert">{{ error }}</p>
    <div class="intake__actions">
      <button type="button" class="ghost-link" :disabled="sending" @click="goTo(step - 1)">← Atrás</button>
      <button type="submit" class="solid-link" :disabled="sending">
        {{ step < total ? 'Continuar' : sending ? 'Guardando…' : paidFlow ? 'Crear mi rutina' : 'Ver mi plan' }} <span aria-hidden="true">→</span>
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
