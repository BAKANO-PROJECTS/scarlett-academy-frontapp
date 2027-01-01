<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import { TRAINING_PLACES, type PlanId } from '@/config/coaching'
import { registerRoutineVisit, registeredVisit } from '@/composables/useConversion'
import { coachingService, type RoutineAnswers, type RoutineSession } from '@/services/coachingService'
import CoachPortrait from './Presale/CoachPortrait.vue'
import PlanChoices from './Presale/PlanChoices.vue'
import RoutineLesson from './RoutineLesson.vue'
import RoutinePreparing from './RoutinePreparing.vue'
import PlanCheckout from './CoachingView/PlanCheckout.vue'

const goals = [
  { id: 'glutes', label: 'Glúteos y piernas' },
  { id: 'full', label: 'Cuerpo completo' },
  { id: 'strength', label: 'Ganar fuerza' },
] as const
const levels = [
  { id: 'beginner', label: 'Estoy empezando' },
  { id: 'returning', label: 'Estoy retomando' },
  { id: 'regular', label: 'Entreno con pesas regularmente' },
] as const
const route = useRoute()
const storageKey = 'letts-routine'
const steps = ['place', 'goal', 'experience', 'details', 'session', 'plans', 'checkout'] as const
type Step = typeof steps[number]
const page = ref<Step>('place')
const step = computed(() => steps.indexOf(page.value))
const direction = ref('forward')
const panel = ref<HTMLElement>()
const place = ref<RoutineAnswers['place']>()
const goal = ref<RoutineAnswers['goal']>()
const experience = ref<RoutineAnswers['experience']>()
const name = ref('')
const email = ref('')
const session = ref<RoutineSession>()
const chosen = ref<PlanId>()
const busy = ref(false)
const restoring = ref(false)
const error = ref('')
const preparing = ref(false)
let mailTimer: number | undefined
const mailNotice = computed(() => {
  switch (session.value?.mailState) {
    case 'delivered': return 'Tu rutina llegó a tu correo.'
    case 'sent': return 'Te enviamos la rutina por correo. Revisa tu bandeja.'
    case 'queued': return 'Tu rutina está lista aquí. El correo está en camino.'
    case 'failed': return 'El correo no llegó. Revisa tu dirección o continúa aquí.'
    case 'unavailable': return 'Tu rutina está disponible aquí. No pudimos confirmar el envío por correo.'
    default: return ''
  }
})
function checkMail(reference: string, attempt = 0) {
  const delays = [600, 1600, 3500, 7500, 15000]
  if (attempt >= delays.length || session.value?.reference !== reference ||
    !['queued', 'sent'].includes(session.value.mailState ?? '')) return
  mailTimer = window.setTimeout(async () => {
    try {
      const { data } = await coachingService.routineMail(reference)
      if (session.value?.reference === reference) session.value.mailState = data.data.state
    } catch { /* La rutina está disponible incluso si el proveedor demora. */ }
    checkMail(reference, attempt + 1)
  }, delays[attempt])
}
onBeforeUnmount(() => {
  window.clearTimeout(mailTimer)
  session.value = undefined
})
const goalLabel = computed(() => goals.find(item => item.id === goal.value)?.label)

function remember(reference: string) {
  try {
    if (reference) sessionStorage.setItem(storageKey, reference)
    else sessionStorage.removeItem(storageKey)
  } catch { /* La sesión sigue disponible en la pestaña. */ }
}

async function show(next: Step) {
  direction.value = steps.indexOf(next) < step.value ? 'backward' : 'forward'
  error.value = ''
  page.value = next
  await nextTick()
  window.scrollTo({ top: 0, behavior: 'instant' })
  panel.value?.focus({ preventScroll: true })
}

async function resume(reference: string) {
  restoring.value = true
  error.value = ''
  try {
    const { data } = await coachingService.resumeRoutine(reference)
    session.value = { ...data.data, reference }
    place.value = data.data.place
    goal.value = data.data.goal
    experience.value = data.data.experience
    await show('session')
  } catch (err) {
    if ((err as { status?: number }).status === 404) {
      remember('')
      error.value = 'Tu enlace venció. Arma una nueva rutina para continuar.'
    } else {
      error.value = 'No pudimos recuperar tu rutina. Vuelve a cargar la página para reintentar.'
    }
  } finally {
    restoring.value = false
  }
}

onMounted(() => {
  registerRoutineVisit(route.query)
  try {
    const reference = sessionStorage.getItem(storageKey)
    if (reference && /^[a-f0-9]{64}$/.test(reference)) void resume(reference)
  } catch { /* El formulario funciona sin almacenamiento. */ }
})

async function create() {
  if (busy.value || !place.value || !goal.value || !experience.value) return
  busy.value = true
  error.value = ''
  preparing.value = true
  const started = performance.now()
  try {
    const { data } = await coachingService.createRoutine({
      name: name.value, email: email.value.toLowerCase(), place: place.value,
      goal: goal.value, experience: experience.value, marketing: true, visitId: registeredVisit(),
    })
    session.value = data.data
    remember(data.data.reference)
    checkMail(data.data.reference)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced) await new Promise(resolve => window.setTimeout(resolve, Math.max(650, 2950 - (performance.now() - started))))
    await show('session')
  } catch (err) {
    const failure = err as { status?: number; message?: string }
    error.value = failure.status && failure.status < 500 && failure.message
      ? failure.message : 'No pudimos armar tu rutina. Intenta de nuevo.'
  } finally {
    busy.value = false
    preparing.value = false
  }
}

function edit(next: 'place' | 'details') {
  remember('')
  session.value = undefined
  window.clearTimeout(mailTimer)
  show(next)
}

async function complete() {
  if (!session.value || busy.value) return
  busy.value = true
  try {
    await coachingService.completeFirst(session.value.reference)
    session.value.completedFirst = true
  } catch {
    error.value = 'No pudimos guardar tu serie. Reintenta o continúa a los planes.'
  } finally {
    busy.value = false
  }
}

function choose(plan: PlanId) {
  chosen.value = plan
  show('checkout')
}
</script>

<template>
  <div class="routine" :class="{ paying: page === 'checkout' }">
    <header v-if="page !== 'checkout'">
      <BrandWordmark size="sm" dark />
      <div v-if="step < 4" class="meter" role="progressbar" aria-label="Preparación de tu rutina"
        :aria-valuenow="step + 1" aria-valuemin="1" aria-valuemax="4">
        <span>{{ step + 1 }} de 4</span>
        <div><i :style="{ width: (step + 1) * 25 + '%' }"></i></div>
      </div>
      <RouterLink v-else-if="page === 'session'" class="login-link" :to="{ name: 'login', query: { siguiente: 'training-plan' } }">Ya soy alumna · Entrar</RouterLink>
      <button v-else class="back" :disabled="busy" @click="show('session')">Mi rutina</button>
    </header>
    <p v-if="restoring" role="status" class="status">Recuperando tu rutina…</p>
    <div v-else class="layout" :class="{ questions: step < 4, wide: page === 'plans' || page === 'session' }">
      <Transition :name="direction">
        <section :key="page" ref="panel" class="panel" tabindex="-1" :aria-busy="busy">
          <p v-if="error" role="alert">{{ error }}</p>
          <template v-if="page === 'place'">
            <h1>¿Dónde quieres <em>entrenar?</em></h1>
            <div class="places">
              <button v-for="option in TRAINING_PLACES" :key="option.id" :aria-pressed="place === option.id"
                @click="place = option.id; show('goal')">
                <img :src="option.id === 'gym' ? '/media-kit/scarlett-13.webp' : '/media-kit/scarlett-08.webp'"
                  alt="" width="1600" height="2400" />
                <span>{{ option.label }}</span>
                <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
            <p>Elige tu espacio y te preparo tres ejercicios para empezar hoy.</p>
          </template>
          <template v-else-if="page === 'goal'">
            <h1>¿Qué quieres <em>trabajar?</em></h1>
            <button v-for="item in goals" :key="item.id" class="option" :aria-pressed="goal === item.id"
              @click="goal = item.id; show('experience')">
              {{ item.label }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
            <button class="back" @click="show('place')">Volver</button>
          </template>
          <template v-else-if="page === 'experience'">
            <h1>¿Cómo te va <em>con las pesas?</em></h1>
            <button v-for="item in levels" :key="item.id" class="option" :aria-pressed="experience === item.id"
              @click="experience = item.id; show('details')">
              {{ item.label }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
            <button class="back" @click="show('goal')">Volver</button>
          </template>
          <RoutinePreparing v-else-if="preparing" :goal="goalLabel" :place="place" :level="levels.find(item => item.id === experience)?.label"
            :session="session" :mail-notice="mailNotice" />
          <form v-else-if="page === 'details'" @submit.prevent="create">
            <h1>Vamos a armar <em>tu rutina.</em></h1>
            <p>¡Te preparo tu rutina y tu guía nutricional con tu plan de Lett’S!</p>
            <p>{{ goalLabel }} · {{ place === 'gym' ? 'En el gym' : 'En casa' }}</p>
            <fieldset :disabled="busy">
              <label>Nombre<input v-model.trim="name" autocomplete="given-name" required maxlength="70" pattern=".*\S.*" /></label>
              <label>Correo<input v-model.trim="email" type="email" autocomplete="email" required maxlength="150" /></label>
              <button type="submit" class="next" aria-describedby="routine-email">
                {{ busy ? 'Armando tu rutina…' : 'Armar mi rutina' }}
              </button>
            </fieldset>
            <small id="routine-email">Al continuar, autorizas a Scarlett a enviarte tu rutina y ofertas por correo.
              <a href="/politicas-privacidad" target="_blank" rel="noopener">Privacidad y baja</a>
            </small>
            <button type="button" class="back" :disabled="busy" @click="show('experience')">Volver</button>
          </form>
          <template v-else-if="page === 'session' && session">
            <RoutineLesson :session="session" :goal="goalLabel" :busy="busy" :mail-notice="mailNotice"
              :level="levels.find(item => item.id === experience)?.label"
              @plans="show('plans')" @choose="choose" @complete="complete" />
            <button class="back" :disabled="busy" @click="edit('place')">Cambiar mis respuestas</button>
          </template>
          <template v-else-if="page === 'plans'">
            <p class="status">Únete a más de 300 mujeres que han cambiado su vida con Scarlett.</p>
            <PlanChoices for-routine @choose="choose" />
          </template>
          <PlanCheckout v-else-if="page === 'checkout' && chosen && session" :plan="chosen"
            :routine="{ name, email, reference: session.reference, completedFirst: session.completedFirst }"
            @back="show('plans')" @change-email="edit('details')" />
        </section>
      </Transition>
      <div v-if="step < 4" class="portrait-panel"><CoachPortrait /></div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.routine {
  min-height: 100svh;
  color: $letts-cacao;
  background: #fff9f6;
  padding: 1.1rem clamp(1rem, 5vw, 5rem) 2.5rem;
  font: 500 1rem/1.45 $font-sans;
  &.paying { padding: 0; }
}
header, .layout { max-width: 1160px; margin-inline: auto; }
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba($letts-cacao, .16);
}
.meter {
  text-align: right;
  font-size: .85rem;
  font-weight: 700;
  div { width: 6rem; height: 5px; margin-top: .4rem; background: $letts-piel; border-radius: 1rem; }
  i { display: block; height: 100%; border-radius: inherit; background: $letts-canela; }
}
.layout { display: grid; grid-template-columns: minmax(0, 1fr); margin-top: clamp(1.5rem, 4vw, 3rem); }
.paying .layout { max-width: none; margin-top: 0; }
.panel {
  grid-area: 1 / 1;
  align-self: start;
  justify-self: center;
  width: min(100%, 620px);
  min-width: 0;
  outline: none;
  overflow-wrap: anywhere;
}
.wide .panel, .paying .panel { width: 100%; }
h1 {
  font: 800 clamp(2.2rem, 4.6vw, 3.85rem)/1.04 $font-sans;
  letter-spacing: -.055em;
  text-wrap: balance;
  margin-bottom: 1.45rem;
  em { color: $letts-canela; font-style: normal; }
}
p { margin: 1rem 0; text-wrap: pretty; }
.status { text-align: center; font-weight: 700; }
[role=alert] { color: #8d2828; }
button { font-weight: 750; min-height: 48px; }
button:focus-visible, a:focus-visible, input:focus-visible { outline: 3px solid $letts-canela; outline-offset: 3px; }
.places {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: .75rem;
  button {
    display: flex;
    flex-direction: column;
    text-align: left;
    background: $letts-piel;
    border-radius: 1.25rem;
    overflow: hidden;
    font-size: clamp(.95rem, 1.5vw, 1.14rem);
    line-height: 1.3;
  }
  img { width: 100%; height: clamp(150px, 44vw, 290px); object-fit: cover; object-position: 50% 9%; }
  button:first-child img { object-position: 50% 42%; }
  span { padding: .9rem .75rem; }
  i { margin: auto .85rem 1rem auto; }
}
.option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-align: left;
  width: 100%;
  background: $letts-piel;
  border-radius: 1rem;
  padding: 1.15rem;
  gap: .7rem;
  margin-bottom: .85rem;
}
.option[aria-pressed=true], .places button[aria-pressed=true], .next { background: $letts-cacao; color: white; }
fieldset { border: none; min-width: 0; }
label {
  display: block;
  font-weight: 700;
  margin-top: 1rem;
  input {
    width: 100%;
    padding: .9rem;
    margin-top: .35rem;
    font: 500 1rem $font-sans;
    border: 1px solid $letts-rubor;
    border-radius: .8rem;
    color: $letts-cacao;
    background: white;
  }
}
.next { width: 100%; padding: 1rem; border-radius: 3rem; margin-top: 1.2rem; }
.back { display: block; margin: .55rem auto; }
header .back { margin: 0; }
.login-link { display: flex; align-items: center; min-height: 44px; font-weight: 700; font-size: .86rem; }
.back, a { text-decoration: underline; text-underline-offset: .18em; }
small { display: block; margin-top: .55rem; font-size: .85rem; color: $letts-canela; }
.wide :deep(.choices) { width: 100%; padding-top: 1rem; }
.portrait-panel { display: none; }
@media (min-width: 900px) {
  .questions { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: clamp(2rem, 5vw, 5rem); }
  .questions .panel { align-self: center; }
  .portrait-panel {
    grid-area: 1 / 2;
    position: relative;
    display: block;
    overflow: hidden;
    min-height: clamp(500px, 66svh, 700px);
    background: $letts-cacao;
    border-radius: 2rem;
    :deep(.photo) { width: 100%; right: 0; top: -6%; height: 106%; mask-image: none; }
    :deep(.photo img) { mask-image: none; }
    :deep(.controls) { display: none; }
  }
}
@media (prefers-reduced-motion: no-preference) {
  .meter i { transition: width .38s ease; }
  .forward-enter-active, .backward-enter-active { transition: opacity .32s ease, translate .36s cubic-bezier(.2,.8,.2,1); }
  .forward-leave-active, .backward-leave-active { transition: opacity .16s, translate .2s; pointer-events: none; }
  .forward-enter-from, .backward-leave-to { opacity: 0; translate: 16px 0; }
  .backward-enter-from, .forward-leave-to { opacity: 0; translate: -16px 0; }
  .places button, .option, .next { transition: background .25s, color .25s, scale .15s; }
  .places img { transition: scale .45s; }
  .places button:hover img { scale: 1.04; }
  button:active { scale: .98; }
  .option:hover, .places button:hover { background: $letts-cacao; color: white; }
}
</style>
