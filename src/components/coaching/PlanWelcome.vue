<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { MONTHS, type GuidedPlan } from '@/config/coaching'
import { WELCOME_VIDEOS } from '@/config/site'

const props = defineProps<{ plan: GuidedPlan; place?: string; stage: 'checkout' | 'intake' | 'member' }>()
const emit = defineEmits<{ skip: [] }>()
const options = [
  { id: 'home', label: 'En casa', icon: 'fa-house' },
  { id: 'gym', label: 'En gimnasio', icon: 'fa-dumbbell' },
] as const
const selected = ref(props.place === 'gym' ? options[1] : options[0])
const clip = computed(() => WELCOME_VIDEOS[selected.value.id])
const player = ref<HTMLVideoElement>()
const playing = ref(false)
const failed = ref(false)

function reset() {
  player.value?.pause()
  playing.value = false
  failed.value = false
}
onBeforeUnmount(reset)

function selectPlace(option: typeof options[number]) {
  if (option.id === selected.value.id) return
  reset()
  selected.value = option
}

async function play() {
  failed.value = false
  playing.value = true
  await nextTick()
  const video = player.value
  if (!video) return
  video.focus({ preventScroll: true })
  try {
    await video.play()
  } catch (error) {
    // Safari puede exigir otro toque en sus controles nativos.
    if (video === player.value && error instanceof DOMException && error.name === 'NotSupportedError') failed.value = true
  }
}
</script>

<template>
  <section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome-top">
      <span>{{ MONTHS[plan] }} meses con Scarlett</span>
      <button v-if="stage === 'checkout'" type="button" @click="player?.pause(); emit('skip')">Ir a mis datos ↓</button>
    </div>
    <h2 id="welcome-title">{{ stage === 'member' ? 'Tu primera sesión' : 'Así será tu primer día' }}</h2>
    <p>{{ stage === 'member' ? 'Repasa los consejos de Scarlett antes de entrenar.' : 'Elige dónde entrenar para ver una muestra de tu bienvenida.' }}</p>
    <div class="places" role="group" aria-label="Lugar de entrenamiento para el video">
      <button v-for="option in options" :key="option.id" type="button" :aria-pressed="option.id === selected.id"
        @click="selectPlace(option)">
        <i :class="['fa-solid', option.icon]" aria-hidden="true"></i>{{ option.label }}
      </button>
    </div>
    <div :key="selected.id" class="screen">
      <video v-if="playing && !failed" ref="player" controls playsinline tabindex="0" :src="clip.src"
        :poster="clip.poster" :aria-label="'Bienvenida de Scarlett · ' + selected.label" @error="failed = true"></video>
      <button v-else type="button" class="cover" :aria-label="(failed ? 'Reintentar' : 'Ver bienvenida') + ' · ' + clip.duration + ' · ' + selected.label" @click="play">
        <img :src="clip.poster" @error="($event.target as HTMLImageElement).hidden = true" width="960" height="540" alt="" />
        <span class="play"><i class="fa-solid fa-play" aria-hidden="true"></i>
          {{ failed ? 'Reintentar' : 'Ver bienvenida' }} · {{ clip.duration }}
        </span>
      </button>
    </div>
    <p v-if="failed" role="alert">No se pudo cargar el video. Puedes leer el resumen y continuar.</p>
    <details :open="failed">
      <summary>Resumen del video · {{ selected.label }}</summary>
      <p v-if="selected.id === 'home'">Reserva una hora fija, prepara tu espacio y empieza con el calentamiento. Sigue los videos, las series y los descansos de tu rutina. Si un ejercicio se vuelve fácil, escríbele a Scarlett por el chat para ajustar la dificultad.</p>
      <p v-else>Revisa los ejercicios antes de ir al gimnasio. Mira la técnica en cada video, sigue las series y los descansos y registra el peso que usaste. Las últimas repeticiones deben costarte sin perder la técnica. Resuelve tus dudas con Scarlett por el chat.</p>
    </details>
    <ol class="roadmap">
      <li v-if="stage === 'checkout'"><strong>Responde 7 preguntas</strong>Después del pago recibirás el acceso por correo. En tu cuenta nos contarás tu objetivo, dónde entrenas y cuántos días tienes.</li>
      <li><strong>Tus primeras 4 semanas</strong>Scarlett usa tus respuestas para preparar tu rutina. Cuando esté lista, la encontrarás en «Mi asesoría».</li>
      <li v-if="plan === 'annual'"><strong>6 sesiones individuales con Scarlett</strong>Una cada dos meses, además de la reunión grupal mensual. Tienes entrada gratuita a los eventos de Scarlett.</li>
      <li v-else><strong>Una reunión grupal al mes</strong>Entrenas con todo el contenido disponible desde el primer día y tienes un 50 % de descuento en los eventos de Scarlett.</li>
    </ol>
  </section>
</template>

<style scoped lang="scss">
.welcome {
  min-width: 0;
  color: $lpb-cafe;
  background: linear-gradient(150deg, $lpb-aqua-soft, white 62%);
  padding: clamp(1rem, 2vw, 1.75rem);
  border-radius: 24px;
  font-size: .92rem;
  line-height: 1.46;
  text-align: left;
}
.welcome-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  margin-top: -.45rem;
  gap: 0 .4rem;
  font-size: .78rem;
  font-weight: 700;
  span { color: #215f5c; }
  button { min-height: 44px; text-decoration: underline; text-underline-offset: .2em; }
}
h2 { font: 600 clamp(1.7rem, 4vw, 2.3rem)/1.09 $font-display; letter-spacing: -.045em; margin: .4rem 0; }
button, summary { color: inherit; cursor: pointer; font: inherit; }
.places {
  display: flex;
  background: white;
  border-radius: 99px;
  padding: 4px;
  margin: 1rem 0 .75rem;
  button { flex: 1; display: flex; gap: .4rem; align-items: center; justify-content: center; min-height: 44px; font-size: .84rem; font-weight: 650; border-radius: inherit; }
  [aria-pressed=true] { background: $lpb-cafe; color: white; }
  [aria-pressed=false]:hover { background: $lpb-aqua-soft; }
}
.screen {
  position: relative;
  aspect-ratio: 16/9;
  background: $lpb-cafe;
  border-radius: 16px;
  overflow: hidden;
  video, button, img { display: block; width: 100%; height: 100%; }
  img[hidden] { display: none; }
  &:focus-within { outline: 3px solid $lpb-cafe; outline-offset: 3px; }
}
.play {
  display: flex;
  gap: .5rem;
  align-items: center;
  position: absolute;
  bottom: .75rem;
  left: .75rem;
  background: $lpb-crema;
  padding: .7rem 1rem;
  font-size: .82rem;
  font-weight: 700;
  border-radius: 99px;
}
summary { padding: .8rem 0; font-weight: 650; font-size: .84rem; }
details p { margin-bottom: 1rem; }
.roadmap { list-style: none; padding: 1rem 0 0; border-top: 1px solid $lpb-aqua; display: grid; gap: 1rem; counter-reset: step; }
li { position: relative; padding-left: 2.6rem; font-size: .88rem; }
li::before { counter-increment: step; content: counter(step); position: absolute; inset: 0 auto auto 0; display: grid; place-items: center; width: 1.9rem; height: 1.9rem; background: $lpb-aqua-soft; border-radius: 50%; font-weight: 700; }
strong { display: block; font-size: .96rem; margin-bottom: .12rem; }
:focus-visible { outline: 3px solid $lpb-cafe; outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .places button, .play { transition: color .2s, background-color .2s, transform .2s; }
  .cover:hover .play { background: $lpb-aqua; transform: translateY(-3px); }
  .screen { animation: reveal .22s ease-out; }
}
@keyframes reveal { from { opacity: .7; transform: translateY(4px); } }
</style>
