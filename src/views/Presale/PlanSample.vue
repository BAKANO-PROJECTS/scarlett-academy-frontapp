<script setup lang="ts">
import { computed, ref } from 'vue'
import type { getAngle } from './angles'

// Ejemplo de fuerza con mancuernas o máquinas. Las cargas se adaptan a cada alumna.
// Mantener el ejemplo público separado de los perfiles internos de administración.
const examples = [
  { place: 'En casa', icon: 'house', rows: [
    ['Sentadilla con mancuerna', '3 × 10–12'],
    ['Remo con mancuernas', '3 × 10–12'],
    ['Press de hombros con mancuernas', '3 × 8–12'],
  ] },
  { place: 'En el gym', icon: 'dumbbell', rows: [
    ['Prensa de piernas', '3 × 10–12'],
    ['Hip thrust en máquina o barra', '3 × 10–12'],
    ['Jalón al pecho', '3 × 10–12'],
  ] },
]
const glutes = [
  { ...examples[0]!, rows: [
    ['Hip thrust con mancuerna', '4 × 10–15'],
    ['Búlgara con mancuernas', '3 × 8–12 por lado'],
    ['Peso muerto rumano con mancuernas', '3 × 10–12'],
  ] },
  { ...examples[1]!, rows: [
    ['Hip thrust con barra', '4 × 8–10'],
    ['Sentadilla búlgara con mancuernas', '3 × 8–10 por lado'],
    ['Peso muerto rumano con barra', '3 × 8–10'],
  ] },
]
const props = defineProps<{ angle?: ReturnType<typeof getAngle> }>()
const options = props.angle?.glutes ? glutes : examples
const selected = ref(options[props.angle?.gym ? 1 : 0]!)
const gym = computed(() => selected.value.icon === 'dumbbell')
const intro = computed(() => {
  if (props.angle?.glutes) return gym.value ? props.angle.example :
    '¿Tienes mancuernas y un sofá firme? Mira cómo adapto el día de glúteos para entrenar en casa.'
  if (props.angle && Boolean(props.angle.gym) === gym.value) return props.angle.example
  return gym.value ? 'Para este día de fuerza usamos la prensa, la máquina de hip thrust y la polea del gimnasio.' :
    'Para esta sesión en casa te muestro tres ejercicios con mancuernas.'
})
const equipment = computed(() => gym.value
  ? props.angle?.glutes ? 'Barra, banco y mancuernas' : 'Prensa, máquina de hip thrust y polea'
  : props.angle?.glutes ? 'Mancuernas y un banco o sofá firme' : 'Un par de mancuernas')
</script>

<template>
  <section id="plan" class="wrap split" aria-labelledby="sample-title">
    <div class="sample-intro">
      <div class="sample-heading">
        <div>
          <p class="eyeline">Tu plan por dentro</p>
          <h2 id="sample-title">{{ angle?.glutes ? 'Glúteos' : 'Pesas' }} <em>{{ gym ? 'en el gym.' : 'en casa.' }}</em></h2>
        </div>
        <img src="/media-kit/scarlett-15.webp" width="100" height="120" alt="Scarlett Córdova, tu entrenadora" />
      </div>
      <p class="equipment"><strong>Equipo para este ejemplo</strong> {{ equipment }}</p>
      <slot name="intro" />
      <p>{{ intro }}</p>
      <ol class="weeks" aria-label="Tus primeras cuatro semanas">
        <li><strong>Semana 1</strong> Practica la técnica y elige tu peso inicial.</li>
        <li><strong>Semanas 2 y 3</strong> Ajusta el peso o las repeticiones según tu registro.</li>
        <li><strong>Semana 4</strong> Compara tus cargas con las de tu primera sesión.</li>
      </ol>
    </div>
    <div class="sample">
      <div class="switch" role="group" aria-label="Comparar rutinas de ejemplo">
        <button v-for="item in options" :key="item.place" :aria-pressed="selected.place === item.place" @click="selected = item">
          <i :class="'fa-solid fa-' + item.icon" aria-hidden="true"></i>{{ item.place }}
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <table>
          <caption>{{ angle?.glutes ? 'Día 1 · Glúteos' : 'Día A · Cuerpo completo' }} · {{ selected.place }}</caption>
          <thead><tr><th>Ejercicio</th><th>Series × reps.</th></tr></thead>
          <tbody>
            <tr v-for="([exercise, sets], index) in selected.rows" :key="exercise">
              <td><span class="step" aria-hidden="true">{{ index + 1 }}</span>{{ exercise }}</td><td>{{ sets }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <small>Estos son los primeros tres ejercicios de una sesión de ejemplo.</small>
      <details class="guidance">
        <summary>¿Cómo me guía la academia?</summary>
        <p>Después del pago, responde 7 preguntas para recibir tu plan de 4 semanas según tu nivel y tus horarios.</p>
        <p>Primero ves el calentamiento. Después, sigue el ejercicio de la pantalla y registra los kilos y las repeticiones de cada serie.</p>
        <p>Un temporizador marca tu descanso. En la siguiente sesión, la academia te muestra tu último peso y te sugiere si mantenerlo o aumentarlo.</p>
      </details>
      <slot />
    </div>
    <img
      class="coach"
      :src="angle?.glutes ? '/media-kit/scarlett-08.webp' : '/media-kit/scarlett-09.webp'"
      :alt="angle?.glutes ? 'Scarlett Córdova haciendo una sentadilla con una mancuerna' : 'Scarlett Córdova haciendo remo con dos mancuernas'"
      loading="lazy" width="1600" height="2400"
    />
  </section>
</template>

<style scoped lang="scss">
.sample-heading { display: flex; align-items: center; gap: .85rem; justify-content: space-between; }
.sample-heading img { width: clamp(76px, 23vw, 106px); height: auto; aspect-ratio: 4 / 5; object-fit: cover; object-position: 50% 8%; border-radius: 1rem; }
.sample-heading h2 { font-size: clamp(2rem, 8.8vw, 3.3rem); }
.sample-heading em { display: block; }
.sample-intro .equipment { font-size: .94rem; line-height: 1.45; margin-top: 1rem; }
.equipment strong { display: block; font-weight: 700; color: var(--accent-deep); }
.weeks {
  list-style: none; padding: 0; margin: 1.1rem 0 0; font-size: .92rem; line-height: 1.45;
  li { padding: .65rem 0; border-top: 1px solid var(--line); }
  strong { display: block; color: var(--accent-deep); }
}
.sample { flex: 1; min-width: 0; border-radius: 1.6rem; padding: clamp(1rem, 3vw, 2.6rem); background: white; }
.guidance { margin-top: 1rem; font-size: .9rem; }
.guidance summary { color: var(--accent-deep); min-height: 48px; }
.coach { display: block; width: min(100%, 21rem); height: auto; margin-inline: auto; border-radius: 1.25rem; }
.sample :deep(.action) { margin-top: 1.2rem; font-size: .92rem; }
.step {
  display: inline-flex; align-items: center; justify-content: center;
  width: 1.8rem; height: 1.8rem; background: $lpb-aqua; border-radius: 50%; margin-right: .55rem;
  font-weight: 750; font-size: .8rem;
}
@media (min-width: 720px) {
  .sample-heading img { display: none; }
  #plan.split {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 2rem; align-items: center;
    > :first-child { width: auto; }
  }
  .sample { grid-column: 2; grid-row: 1 / 3; }
  .coach { grid-column: 1; }
}
@media (min-width: 1080px) {
  #plan.split { grid-template-columns: .9fr 1fr 1.32fr; }
  .coach { grid-row: 1; }
  .sample { grid-column: 3; grid-row: 1; }
}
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
td:last-child, th:last-child { text-align: right; padding-left: .65rem; width: 32%; }
td:last-child { font-family: $font-mono; font-weight: 600; }
th { font-size: .8rem; color: var(--accent-deep); }
small { display: block; margin-top: 1rem; color: $lpb-muted; }
</style>
