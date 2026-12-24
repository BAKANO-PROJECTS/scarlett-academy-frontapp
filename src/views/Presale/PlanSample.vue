<script setup lang="ts">
import { ref } from 'vue'

// Extracto de Fase 1, día A de cuerpo completo (coachingTemplates, mama_sin_tiempo).
// Mantener el ejemplo público separado de los perfiles internos de administración.
const examples = [
  { place: 'En casa', icon: 'house', rows: [
    ['Sentadilla a silla', '3 × 10–15'],
    ['Puente de glúteo con banda en rodillas', '3 × 12–20'],
    ['Remo con banda', '3 × 12–15'],
  ] },
  { place: 'En el gym', icon: 'dumbbell', rows: [
    ['Prensa de piernas', '3 × 10–12'],
    ['Hip thrust en máquina o barra', '3 × 10–12'],
    ['Jalón al pecho', '3 × 10–12'],
  ] },
]
const props = defineProps<{ example?: string; gym?: boolean }>()
const selected = ref(examples[props.gym ? 1 : 0]!)
</script>

<template>
  <section id="plan" class="wrap split" aria-labelledby="sample-title">
    <div>
      <p class="eyeline">Tu plan por dentro</p>
      <h2 id="sample-title">En casa o <em>en el gym.</em></h2>
      <p>{{ example ?? '¿Qué harías el primer día? Compara dos versiones de una misma sesión de cuerpo completo. Los ejercicios cambian según el equipo que tengas.' }}</p>
      <p>Durante las primeras cuatro semanas trabajamos la técnica y ajustamos el peso o las repeticiones según tu progreso.</p>
    </div>
    <div class="sample">
      <div class="switch" role="group" aria-label="Comparar rutinas de ejemplo">
        <button v-for="item in examples" :key="item.place" :aria-pressed="selected.place === item.place" @click="selected = item">
          <i :class="'fa-solid fa-' + item.icon" aria-hidden="true"></i>{{ item.place }}
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <table>
          <caption>Fase 1 · Día A · {{ selected.place }}</caption>
          <thead><tr><th>Ejercicio</th><th>Series × reps.</th></tr></thead>
          <tbody>
            <tr v-for="[exercise, sets] in selected.rows" :key="exercise">
              <td>{{ exercise }}</td><td>{{ sets }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <small>Ejemplo parcial. Tu rutina se prepara después de la evaluación.</small>
    </div>
  </section>
</template>

<style scoped lang="scss">
.sample { flex: 1; border-radius: 1.6rem; padding: clamp(1rem, 3vw, 2.6rem); background: white; }
.switch { display: flex; background: $lpb-crema; border-radius: 99px; padding: .3rem; }
button {
  flex: 1; padding: .5rem .25rem; min-height: 46px; border-radius: 99px; font-weight: 700; font-size: clamp(.83rem, 1.3vw, 1rem);
  i { margin-right: .45rem; }
  &[aria-pressed="true"] { background: $lpb-cafe; color: white; }
  &:focus-visible { outline-color: $lpb-cafe !important; }
  &:hover { text-decoration: underline; }
}
table { width: 100%; border-collapse: collapse; font-size: clamp(.85rem, 1.42vw, 1rem); text-align: left; }
caption { font: 600 1.35rem $font-display; margin: 1.6rem 0 .7rem; text-align: left; }
td, th { padding: .9rem 0; border-bottom: 1px solid var(--line); }
td:last-child, th:last-child { text-align: right; white-space: nowrap; padding-left: .65rem; }
td:last-child { font-family: $font-mono; font-weight: 600; }
th { font-size: .8rem; color: var(--accent-deep); }
small { display: block; margin-top: 1rem; color: $lpb-muted; }
</style>
