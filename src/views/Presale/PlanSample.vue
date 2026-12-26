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
  return gym.value ? 'Para este día de fuerza usamos la prensa, el banco y la polea del gimnasio.' :
    'Para esta sesión en casa te muestro tres ejercicios con mancuernas.'
})
</script>

<template>
  <section id="plan" class="wrap split" aria-labelledby="sample-title">
    <div>
      <p class="eyeline">Tu plan por dentro</p>
      <h2 id="sample-title">{{ angle?.glutes ? 'Día de glúteos' : 'Pesas' }} <em>{{ gym ? 'en el gym.' : 'en casa.' }}</em></h2>
      <slot name="intro" />
      <p>{{ intro }}</p>
      <p>Después de pagar, respondes 7 preguntas. Con eso preparo tus primeras 4 semanas de entrenamiento para ganar masa muscular.</p>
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
.sample { flex: 1; min-width: 0; border-radius: 1.6rem; padding: clamp(1rem, 3vw, 2.6rem); background: white; }
.coach { display: block; width: min(100%, 21rem); height: auto; margin-inline: auto; border-radius: 1.25rem; }
.sample :deep(.action) { margin-top: 1.2rem; font-size: .92rem; }
.step {
  display: inline-flex; align-items: center; justify-content: center;
  width: 1.8rem; height: 1.8rem; background: $lpb-aqua; border-radius: 50%; margin-right: .55rem;
  font-weight: 750; font-size: .8rem;
}
@media (min-width: 720px) {
  #plan.split {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 2rem; align-items: center;
    > :first-child { width: auto; }
  }
  .sample { grid-column: 2; grid-row: 1 / 3; }
  .coach { grid-column: 1; }
}
@media (min-width: 1080px) {
  #plan.split { grid-template-columns: .72fr 1fr 1.32fr; }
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
