<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { coachingService, type RoutineSession } from '@/services/coachingService'
import { useOffers } from './Presale/useOffers'

const props = defineProps<{ session: RoutineSession; goal?: string; busy: boolean }>()
const emit = defineEmits<{ plans: []; choose: [plan: 'quarterly']; complete: [] }>()
const first = computed(() => props.session.rows[0]!)
const { status, available, prices, money, track, launched, startLabel } = useOffers()
const frame = ref<HTMLIFrameElement>()
const replay = ref<HTMLButtonElement>()
const stream = ref('')
const duration = ref(0)
const elapsed = ref(0)
const ended = ref(false)
const fallback = ref(false)
const failed = ref(false)
const origin = 'https://iframe.mediadelivery.net'
const fullTime = computed(() => Math.floor(duration.value / 60) + ':' + String(duration.value % 60).padStart(2, '0'))
let timeout: number | undefined
let disposed = false

async function open() {
  ended.value = false
  failed.value = false
  fallback.value = false
  elapsed.value = 0
  try {
    const { data } = await coachingService.routineVideo(props.session.reference)
    if (disposed) return
    if (new URL(data.data.url).origin !== origin) throw new Error()
    duration.value = data.data.duration
    stream.value = data.data.url
    timeout = window.setTimeout(useFallback, 8000)
  } catch {
    useFallback()
  }
}

function useFallback() {
  window.clearTimeout(timeout)
  if (disposed) return
  stream.value = ''
  fallback.value = true
}

function finish() {
  if (ended.value || disposed) return
  ended.value = true
  elapsed.value = 20
  stream.value = ''
  nextTick(() => replay.value?.focus({ preventScroll: true }))
}

function receive(event: MessageEvent) {
  if (event.source !== frame.value?.contentWindow || event.origin !== origin) return
  let message = event.data
  if (typeof message === 'string') {
    try { message = JSON.parse(message) } catch { return }
  }
  if (message?.event === 'ready') {
    window.clearTimeout(timeout)
    for (const name of ['timeupdate', 'ended', 'error']) {
      frame.value?.contentWindow?.postMessage(JSON.stringify({
        context: 'player.js', version: '0.0.11', method: 'addEventListener', value: name, listener: name,
      }), origin)
    }
  }
  if (message?.event === 'timeupdate' && Number.isFinite(message.value?.seconds)) {
    elapsed.value = Math.min(20, message.value.seconds)
    if (elapsed.value >= 20) finish()
  }
  if (message?.event === 'ended') finish()
  if (message?.event === 'error' && !message.value?.code) useFallback()
}

function buy() {
  track('quarterly')
  emit('choose', 'quarterly')
}

onMounted(() => {
  window.addEventListener('message', receive)
  open()
})
onBeforeUnmount(() => {
  disposed = true
  window.clearTimeout(timeout)
  window.removeEventListener('message', receive)
})
</script>

<template>
  <div class="lesson">
    <div class="training">
      <div class="heading">
        <p>{{ goal }} · {{ session.place === 'gym' ? 'En el gym' : 'En casa' }}</p>
        <h1>{{ first.exercise }}</h1>
      </div>
      <div class="player">
        <img :src="'/rutina/' + first.clip + '.jpg'" alt="" width="1280" height="720" />
        <iframe v-if="stream" ref="frame" :src="stream" :title="'Scarlett demuestra ' + first.exercise"
          allow="autoplay; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"
          @error="useFallback" />
        <video v-else-if="fallback && !ended && !failed" :src="'/rutina/' + first.clip + '.mp4'"
          :aria-label="'Scarlett demuestra ' + first.exercise" playsinline muted autoplay controls
          controlslist="nodownload" @timeupdate="elapsed = $event.target instanceof HTMLVideoElement ? $event.target.currentTime : 0"
          @ended="finish" @error="failed = true" />
        <Transition name="reveal">
          <div v-if="ended" class="invitation">
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            <h2>¿Entrenamos juntas?</h2>
            <button class="action" @click="emit('plans')">Entrar a Lett’s y elegir plan</button>
            <button ref="replay" class="repeat" @click="open">Volver a ver los 20 segundos</button>
          </div>
        </Transition>
        <button v-if="failed" class="retry" @click="open">Reintentar video</button>
      </div>
      <div class="timeline">
        <span>{{ ended ? 'Adelanto terminado' : '20 segundos gratis' }}</span>
        <span><i class="fa-solid fa-lock" aria-hidden="true"></i> Clase completa {{ duration ? fullTime : '' }}</span>
      </div>
      <div class="track" aria-hidden="true">
        <div :style="{ width: (20 / (duration || 60) * 100) + '%' }">
          <span :style="{ width: (elapsed / 20 * 100) + '%' }"></span>
        </div>
      </div>
      <div class="guide">
        <strong>{{ first.sets }} · series × repeticiones</strong>
        <p>{{ first.guidance }}</p>
        <button v-if="!session.completedFirst" :disabled="busy" @click="emit('complete')">
          {{ busy ? 'Guardando…' : 'Marcar mi primera serie como hecha' }}
        </button>
        <p v-else role="status">✓ Primera serie completada</p>
      </div>
    </div>
    <aside class="offer">
      <h2>Desbloquea tu rutina en <em>Lett’s.</em></h2>
      <p>Únete a más de 300 mujeres que han cambiado su vida con Scarlett.</p>
      <div v-if="status === 'ready' && available.quarterly" class="price">
        <strong>{{ money(prices.quarterly) }}</strong> USD cada 3 meses
      </div>
      <button v-if="status === 'ready' && available.quarterly" class="action" @click="buy">
        Comprar plan trimestral <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </button>
      <button :class="status === 'ready' && available.quarterly ? 'more' : 'action'" @click="emit('plans')">
        {{ status === 'ready' && available.quarterly ? 'Ver otros planes' : 'Ver planes y precios' }}
      </button>
      <p class="details">Paga con PayPhone y entra con tu correo. Completa tu cuestionario para ver la clase completa y tu plan de 4 semanas.</p>
      <p class="details">{{ launched ? 'Comienza al confirmar el pago.' : 'Tu plan empieza ' + startLabel + '.' }} Cancela cuando quieras.</p>
    </aside>
    <section class="locked">
      <h2>Sigue con estos ejercicios</h2>
      <button v-for="row in session.rows.slice(1)" :key="row.exercise" @click="emit('plans')"
        :aria-label="'Desbloquear ' + row.exercise + ' y ver planes'">
        <span class="lock"><i class="fa-solid fa-lock" aria-hidden="true"></i></span>
        <span>{{ row.exercise }}</span>
        <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    </section>
  </div>
</template>

<style scoped lang="scss">
.lesson { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.2rem; }
.training { display: contents; }
.heading { margin-bottom: -.4rem; }
.heading p { font-size: .87rem; color: $letts-canela; font-weight: 700; }
h1, h2 { font-weight: 800; line-height: 1.08; letter-spacing: -.045em; text-wrap: balance; }
h1 { margin-top: .35rem; font-size: clamp(1.6rem, 3.3vw, 2.9rem); }
h2 { font-size: clamp(1.55rem, 2.6vw, 2.2rem); }
.player {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  background: $letts-cacao;
  border-radius: 1.25rem;
  overflow: hidden;
  box-shadow: 0 10px 22px rgba($letts-cacao,.12);
  > img, iframe, video, .invitation, .retry { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
}
.invitation, .retry {
  background: rgba($letts-cacao,.91);
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  padding: .6rem;
  text-align: center;
  h2 { font-size: clamp(1.27rem, 3vw, 2.35rem); }
  > i { color: $letts-piel; }
  .action { width: auto; padding-inline: 1rem; font-size: .9rem; }
}
button { font-weight: 750; min-height: 44px; }
button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.repeat, .more, .guide button { text-decoration: underline; text-underline-offset: .2em; font-size: .9rem; }
.timeline { display: flex; align-items: center; justify-content: space-between; font-weight: 700; font-size: .8rem; gap: .45rem; }
.timeline span:last-child { color: $letts-canela; text-align: right; }
.track {
  background: repeating-linear-gradient(120deg, #e5cac3 0 5px, #f2ded9 5px 10px);
  height: 6px;
  border-radius: 1rem;
  overflow: hidden;
  margin-top: -1rem;
  div, span { display: block; height: 100%; }
  div { background: $letts-rubor; }
  span { background: $letts-cacao; }
}
.offer {
  grid-row: 5;
  border-radius: 1.4rem;
  padding: clamp(1.15rem, 3vw, 2rem);
  color: white;
  background: $letts-cacao;
  em { color: $letts-piel; font-style: normal; }
  p { margin: .75rem 0; }
  .details { font-size: .88rem; color: $letts-piel; line-height: 1.45; }
  p:last-child { margin-bottom: 0; }
}
.price { display: flex; align-items: baseline; gap: .5rem; font-size: .95rem; margin: .85rem 0; }
.price strong { font: 800 2.3rem/1 $font-sans; letter-spacing: -.05em; }
.action {
  background: $letts-piel;
  color: $letts-cacao;
  border-radius: 2rem;
  padding: .65rem .8rem;
  width: 100%;
  min-height: 50px;
  display: flex;
  gap: .55rem;
  align-items: center;
  justify-content: center;
}
.more { width: 100%; margin-top: .4rem; }
.guide { font-size: .95rem; }
.guide p { margin-top: .35rem; }
.locked {
  display: grid;
  gap: .7rem;
  h2 { font-size: 1.3rem; margin-bottom: .2rem; }
  button {
    padding: .85rem;
    background: $letts-piel;
    border-radius: 1rem;
    text-align: left;
    display: flex;
    align-items: center;
    gap: .7rem;
    font-size: .95rem;
  }
  .lock { display: grid; place-items: center; flex: 0 0 2.5rem; height: 2.5rem; background: white; border-radius: 50%; }
  button > i { margin-left: auto; font-size: .85rem; }
}
@media (min-width: 900px) {
  .lesson { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 1.6rem 2.5rem; }
  .training { grid-area: 1 / 1 / 3 / 2; display: grid; align-content: start; gap: 1rem; }
  .track { margin-top: -.6rem; }
  .offer { grid-area: 1 / 2; }
  .locked { grid-area: 2 / 2; align-self: start; }
}
@media (prefers-reduced-motion: no-preference) {
  .reveal-enter-active { transition: opacity .28s ease; }
  .reveal-enter-from { opacity: 0; }
  .action, .locked button { transition: background-color .22s, transform .18s; }
  .action:hover, .locked button:hover { background-color: #ffd3c8; }
  .action:active, .locked button:active { transform: scale(.98); }
  .track span { transition: width .25s linear; }
}
</style>
