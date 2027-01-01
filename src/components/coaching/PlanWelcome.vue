<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { smoothToggle } from '@/composables/useSmoothDetails'
import { MONTHS, type PaidWelcome } from '@/config/coaching'
import { useCloudinary } from '@/composables/useCloudinary'
import { coachingService } from '@/services/coachingService'

const props = defineProps<{ welcome: PaidWelcome; place?: string; receipt?: boolean }>()
const { scarlett } = useCloudinary()
const poster = scarlett('warm', { w: 960, h: 540, crop: 'fill', gravity: 'face' })
const access = ref(props.welcome)
const options = [
  { id: 'home', label: 'En casa', icon: 'fa-house' },
  { id: 'gym', label: 'En gimnasio', icon: 'fa-dumbbell' },
] as const
const selected = ref(props.place === 'gym' ? options[1] : options[0])
const duration = computed(() => selected.value.id === 'gym' ? '1:05' : '0:58')
const refreshing = ref(false)
const player = ref<HTMLIFrameElement>()
const playing = ref(false)
const failed = ref(false)

function reset() {
  playing.value = false
  failed.value = false
}

function selectPlace(option: typeof options[number]) {
  if (option.id === selected.value.id) return
  reset()
  selected.value = option
}

async function play() {
  if (refreshing.value) return
  if (!props.receipt && (failed.value || Date.now() + 70_000 >= access.value.expiresAt)) {
    refreshing.value = true
    try {
      const fresh = (await coachingService.mine()).data.data.welcome
      if (!fresh) throw new Error()
      access.value = fresh
    } catch {
      failed.value = true
      return
    } finally {
      refreshing.value = false
    }
  }
  failed.value = false
  playing.value = true
  await nextTick()
  player.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome-top">{{ MONTHS[welcome.plan] }} meses con Scarlett</div>
    <h2 id="welcome-title">¡Bienvenida a tu plan!</h2>
    <p>Elige dónde vas a entrenar para ver el mensaje de Scarlett.</p>
    <div class="places" role="group" aria-label="Lugar de entrenamiento para el video">
      <button v-for="option in options" :key="option.id" type="button" :disabled="refreshing" :aria-pressed="option.id === selected.id"
        @click="selectPlace(option)">
        <i :class="['fa-solid', option.icon]" aria-hidden="true"></i>{{ option.label }}
      </button>
    </div>
    <div :key="selected.id" class="screen">
      <iframe v-if="playing && !failed" ref="player" :src="access[selected.id]"
        :title="'Bienvenida de Scarlett · ' + selected.label" allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen @error="failed = true"></iframe>
      <button v-else type="button" class="cover" :disabled="refreshing" :aria-label="(failed ? 'Reintentar' : 'Ver bienvenida') + ' · ' + duration + ' · ' + selected.label" @click="play">
        <img :src="poster" @error="($event.target as HTMLImageElement).hidden = true" width="960" height="540" alt="" />
        <span class="play"><i class="fa-solid fa-play" aria-hidden="true"></i>
          {{ failed ? 'Reintentar' : 'Ver bienvenida' }} · {{ duration }}
        </span>
      </button>
    </div>
    <button v-if="playing && !failed" class="retry" @click="failed = true">¿Problemas para reproducir?</button>
    <p v-if="failed" role="alert">No se pudo cargar el video. Puedes leer el resumen y volver a verlo en Mi asesoría.</p>
    <details :open="failed">
      <summary @click="smoothToggle">Resumen del video · {{ selected.label }}</summary>
      <p v-if="selected.id === 'home'">Reserva una hora fija, prepara tu espacio y empieza con el calentamiento. Sigue los videos, las series y los descansos de tu rutina. Si un ejercicio se vuelve fácil, escríbele a Scarlett por el chat para ajustar la dificultad.</p>
      <p v-else>Revisa los ejercicios antes de ir al gimnasio. Mira la técnica en cada video, sigue las series y los descansos y registra el peso que usaste. Las últimas repeticiones deben costarte sin perder la técnica. Resuelve tus dudas con Scarlett por el chat.</p>
    </details>
    <slot />
    <ol class="roadmap">
      <li v-if="!place"><strong>Completa 5 pasos</strong>Cuéntanos tu objetivo, dónde entrenas y cuántos días tienes. Lo que elijas en el cuestionario será la base de tu rutina.</li>
      <li><strong>Tus primeras 4 semanas</strong>Scarlett usa tus respuestas para preparar tu rutina. Cuando esté lista, la encontrarás en «Mi asesoría».</li>
      <li v-if="welcome.plan === 'annual'"><strong>6 sesiones individuales con Scarlett</strong>Una cada dos meses, además de la reunión grupal mensual. Tienes entrada gratuita a los eventos de Scarlett.</li>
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
.welcome-top { color: $letts-canela; font-size: .8rem; font-weight: 700; }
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
  iframe, button, img { display: block; width: 100%; height: 100%; }
  iframe { border: 0; }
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
.retry { min-height: 44px; font-size: .84rem; text-decoration: underline; }
summary { padding: .8rem 0; font-weight: 650; font-size: .84rem; }
details p { margin-bottom: 1rem; }
.roadmap { list-style: none; padding: 1rem 0 0; margin-top: .75rem; border-top: 1px solid $lpb-aqua; display: flex; flex-direction: column; gap: 1rem; counter-reset: step; }
li { position: relative; padding-left: 2.6rem; font-size: .88rem; }
li::before { counter-increment: step; content: counter(step); position: absolute; inset: 0 auto auto 0; display: flex; align-items: center; justify-content: center; width: 1.9rem; height: 1.9rem; background: $lpb-aqua-soft; border-radius: 50%; font-weight: 700; }
strong { display: block; font-size: .96rem; margin-bottom: .12rem; }
:focus-visible { outline: 3px solid $lpb-cafe; outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .places button, .play { transition: color .2s, background-color .2s, transform .2s; }
  .cover:hover .play { background: $lpb-aqua; transform: translateY(-3px); }
  .screen { animation: reveal .22s ease-out; }
}
@keyframes reveal { from { opacity: .7; transform: translateY(4px); } }
</style>
