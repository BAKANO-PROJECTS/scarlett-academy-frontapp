<script setup lang="ts">
/**
 * Entrenar: la sesión paso a paso en el celular. Calentamiento → un ejercicio
 * por vez → por cada serie peso, repeticiones y RIR → descanso → siguiente.
 * Lo anotado se guarda en el dispositivo hasta terminar, por si se cierra la app.
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useStudentPreview } from '@/components/dashboard/studentPreview'
import ExerciseVideo from '@/components/coaching/ExerciseVideo.vue'
import { trainingService, dayTitle, type LoggedSet, type TrainingData } from '@/services/trainingService'

const route = useRoute()
const preview = useStudentPreview()
const data = ref<TrainingData | null>(null)
const loading = ref(true)
const error = ref('')
const saving = ref(false)
const finished = ref(false)

const week = ref(1)
const session = ref(0)
/** -1 = calentamiento; 0..n-1 = ejercicio; n = resumen */
const idx = ref(-1)
const sets = reactive<Record<string, (LoggedSet & { done: boolean })[]>>({})

const plan = computed(() => data.value?.plan ?? null)
const dayKey = computed(() => plan.value?.schedule[week.value - 1]?.[session.value] ?? null)
const day = computed(() => plan.value?.days.find((d) => d.key === dayKey.value) ?? null)
const exercises = computed(() => day.value?.exercises ?? [])
const ex = computed(() => exercises.value[idx.value] ?? null)
const weekInfo = computed(() => data.value?.weeks?.[week.value - 1])
const sug = computed(() => (ex.value ? data.value?.suggestions?.[ex.value.id] : undefined))
const draftKey = computed(() => `train-draft-${plan.value?.id}-${week.value}-${session.value}`)
const unitLabel = computed(() => ({ reps: 'Reps', s: 'Segundos', m: 'Metros', pasos: 'Pasos' })[ex.value?.dose.unit ?? 'reps'])

function initSets() {
  for (const e of exercises.value) {
    if (sets[e.id]) continue
    const s = data.value?.suggestions?.[e.id]
    sets[e.id] = Array.from({ length: e.dose.sets }, () => ({ weight: s?.weight ?? null, reps: null, rir: weekInfo.value?.target ?? 2, done: false }))
  }
}

async function load() {
  loading.value = true
  try {
    data.value = preview?.training ?? (await trainingService.plan()).data.data
    const qw = Number(route.query.semana), qs = Number(route.query.sesion)
    if (qw >= 1 && qw <= 4 && Number.isInteger(qs) && plan.value?.schedule[qw - 1]?.[qs]) { week.value = qw; session.value = qs }
    else if (data.value.next) { week.value = data.value.next.week; session.value = data.value.next.session }
    if (!preview) try {
      const saved = JSON.parse(localStorage.getItem(draftKey.value) || 'null')
      if (saved?.sets) Object.assign(sets, saved.sets)
      if (typeof saved?.idx === 'number') idx.value = saved.idx
    } catch { /* sin borrador */ }
    initSets()
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos cargar tu plan.'
  } finally {
    loading.value = false
  }
}
onMounted(load)

watch([sets, idx], () => {
  if (preview || !plan.value || finished.value) return
  try { localStorage.setItem(draftKey.value, JSON.stringify({ sets, idx: idx.value })) } catch { /* ignorar */ }
}, { deep: true })

// ---------- Descanso ----------
const rest = ref(0)
let timer: number | undefined
function startRest(seconds: number) {
  window.clearInterval(timer)
  rest.value = seconds
  timer = window.setInterval(() => {
    rest.value -= 1
    if (rest.value <= 0) { window.clearInterval(timer); navigator.vibrate?.(200) }
  }, 1000)
}
const skipRest = () => { window.clearInterval(timer); rest.value = 0 }
onBeforeUnmount(() => window.clearInterval(timer))
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function markDone(i: number) {
  const list = sets[ex.value!.id]!
  list[i]!.done = true
  if (list.some((s) => !s.done)) startRest(ex.value!.restSeconds)
}
const allDone = computed(() => (ex.value ? sets[ex.value.id]?.every((s) => s.done) : false))
const go = (n: number) => {
  skipRest()
  idx.value = n
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

async function finish() {
  if (!plan.value || saving.value) return
  saving.value = true
  error.value = ''
  try {
    const entries = exercises.value.map((e) => ({ exerciseId: e.id, sets: (sets[e.id] ?? []).filter((s) => s.done).map(({ weight, reps, rir }) => ({ weight, reps, rir })) }))
    data.value = preview ? preview.save(week.value, session.value, entries)
      : (await trainingService.saveSession({ week: week.value, session: session.value, entries })).data.data
    finished.value = true
    if (!preview) try { localStorage.removeItem(draftKey.value) } catch { /* ignorar */ }
    idx.value = exercises.value.length
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos guardar tu sesión. Inténtalo otra vez.'
  } finally {
    saving.value = false
  }
}

const doneSets = computed(() => exercises.value.reduce((n, e) => n + (sets[e.id]?.filter((s) => s.done).length ?? 0), 0))
const totalSets = computed(() => exercises.value.reduce((n, e) => n + e.dose.sets, 0))
</script>

<template>
  <div class="train">
    <p v-if="loading" class="muted" aria-live="polite">Cargando tu sesión…</p>
    <p v-else-if="error && !plan" class="alert" role="alert">{{ error }}</p>

    <section v-else-if="!plan" class="card center">
      <h1 class="title">Aún no tienes plan</h1>
      <p>Tu plan aparece aquí cuando se confirma el pago de tu asesoría.</p>
      <RouterLink :to="{ name: 'coaching' }" class="pill">Ver asesorías</RouterLink>
    </section>

    <section v-else-if="plan.status === 'review'" class="card center">
      <span class="badge" aria-hidden="true">✦</span>
      <h1 class="title">Scarlett está revisando tu plan</h1>
      <p>Consulta el estado de tu rutina en Mi asesoría.</p>
    </section>

    <template v-else-if="day">
      <header class="head">
        <p class="kicker">Semana {{ week }} · RIR {{ weekInfo?.rir }} · {{ weekInfo?.focus }}</p>
        <h1 class="title">{{ dayTitle(day) }}</h1>
        <div class="bar" role="progressbar" :aria-valuenow="doneSets" aria-valuemin="0" :aria-valuemax="totalSets" :aria-label="`${doneSets} de ${totalSets} series`">
          <span :style="{ width: `${totalSets ? (doneSets / totalSets) * 100 : 0}%` }" />
        </div>
      </header>

      <!-- Calentamiento -->
      <section v-if="idx === -1" class="card letts-change">
        <h2 class="sub">Antes de empezar</h2>
        <p><strong>Calentamiento:</strong> 5 minutos de movimiento suave y 1–2 series ligeras del primer ejercicio.</p>
        <ExerciseVideo v-if="data?.firstLesson" :video-key="data.firstLesson.key"
          :label="'Ver mi primera clase completa · ' + data.firstLesson.exercise" />
        <ExerciseVideo v-for="key in data?.mobility" :key="key" :video-key="key"
          :label="key === 'movilidad-superior' ? 'Movilidad de tren superior' : 'Movilidad de tren inferior'" />
        <p><strong>RIR {{ weekInfo?.rir }}:</strong> termina cada serie sintiendo que podías hacer {{ weekInfo?.rir }} repeticiones más con buena técnica.</p>
        <p v-if="plan.coachNote" class="ex__coach"><strong>Scarlett:</strong> {{ plan.coachNote }}</p>
        <ol class="list">
          <li v-for="(e, i) in exercises" :key="e.id"><span>{{ i + 1 }}</span>{{ e.name }} <small>{{ e.doseLabel }}</small></li>
        </ol>
        <button type="button" class="pill" @click="go(0)">Empezar sesión <span aria-hidden="true">→</span></button>
      </section>

      <!-- Ejercicio -->
      <section v-else-if="ex" :key="ex.id" class="card ex letts-change">
        <p class="kicker kicker--dark">Ejercicio {{ idx + 1 }} de {{ exercises.length }}</p>
        <h2 class="ex__name">{{ ex.name }}</h2>
        <ExerciseVideo v-if="data?.videos?.[ex.name]" :video-key="data.videos[ex.name]!" :label="'Ver técnica · ' + ex.name" />
        <p class="ex__dose">{{ ex.doseLabel }} · descanso {{ ex.big ? '2–3 min' : '1–2 min' }}</p>
        <p v-if="ex.note" class="ex__note">{{ ex.note }}</p>
        <p v-if="ex.coachNote" class="ex__coach"><strong>Scarlett:</strong> {{ ex.coachNote }}</p>
        <div v-if="sug" class="tip">
          <p class="tip__tag">Tu carga de hoy</p>
          <p>{{ sug.text }}</p>
          <p v-if="sug.last" class="tip__last">Última vez: {{ sug.last.map((s) => `${s.weight ?? '–'} kg × ${s.reps ?? '–'}`).join(' · ') }}</p>
        </div>

        <ol class="sets">
          <li v-for="(s, i) in sets[ex.id]" :key="i" class="set" :class="{ 'is-done': s.done }">
            <p class="set__n">Serie {{ i + 1 }}</p>
            <div class="set__fields">
              <label>Peso (kg)
                <input v-model.number="s.weight" type="number" inputmode="decimal" min="0" max="500" step="0.5" placeholder="–" :disabled="s.done" />
              </label>
              <label>{{ unitLabel }}
                <input v-model.number="s.reps" type="number" inputmode="numeric" min="0" max="300" :placeholder="ex.dose.min === ex.dose.max ? String(ex.dose.max) : `${ex.dose.min}–${ex.dose.max}`" :disabled="s.done" />
              </label>
            </div>
            <fieldset class="rir" :disabled="s.done">
              <legend>¿Cuántas más podías hacer? (RIR)</legend>
              <template v-for="r in [0, 1, 2, 3, 4]" :key="r">
                <input :id="`rir-${ex.id}-${i}-${r}`" v-model.number="s.rir" type="radio" class="sr" :name="`rir-${ex.id}-${i}`" :value="r" />
                <label :for="`rir-${ex.id}-${i}-${r}`">{{ r === 4 ? '4+' : r }}</label>
              </template>
            </fieldset>
            <button v-if="!s.done" type="button" class="pill pill--set" @click="markDone(i)">✓ Serie hecha</button>
            <button v-else type="button" class="edit letts-change" @click="s.done = false">Editar</button>
          </li>
        </ol>

        <div class="nav">
          <button type="button" class="ghost" @click="go(idx - 1)">← Atrás</button>
          <button v-if="idx < exercises.length - 1" type="button" class="pill" :class="{ 'pill--soft': !allDone }" @click="go(idx + 1)">Siguiente ejercicio →</button>
          <button v-else type="button" class="pill" :disabled="saving" @click="finish">{{ saving ? 'Guardando…' : 'Terminar sesión ✓' }}</button>
        </div>
        <p v-if="error" class="alert" role="alert">{{ error }}</p>
      </section>

      <!-- Resumen -->
      <section v-else class="card center">
        <span class="badge" aria-hidden="true">✓</span>
        <h2 class="title">¡Sesión completa!</h2>
        <p>{{ doneSets }} series guardadas. En la próxima sesión te sugerimos la carga según lo que hiciste hoy.</p>
        <RouterLink v-if="data?.next" :to="{ name: 'training-plan' }" class="pill">Ver mi plan</RouterLink>
        <RouterLink :to="{ name: 'training-progress' }" class="link">Ver mi progreso</RouterLink>
      </section>

      <!-- Descanso -->
      <Transition name="rest">
        <div v-if="rest > 0" class="rest" role="timer" aria-live="off">
          <p class="kicker">Descansa</p>
          <p class="rest__time">{{ mmss(rest) }}</p>
          <div class="rest__actions">
            <button type="button" class="ghost ghost--light" @click="rest += 30">+30 s</button>
            <button type="button" class="pill" @click="skipRest">Listo, siguiente serie</button>
          </div>
        </div>
      </Transition>
    </template>
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino; $orange: $lpb-green; $lime: $lpb-gold; $paper: $lpb-paper; $cream: $lpb-cream; $display: 'Montserrat', $font-sans;
.train { display: flex; flex-direction: column; gap: 1rem; max-width: 640px; color: $ink; padding-bottom: 7rem; p { margin: 0; line-height: 1.55; } }
.muted { color: rgba($ink, .6); }
.alert { background: $alert-error-bg; color: $alert-error; border-radius: 14px; padding: .8rem 1rem; }
.kicker { font-family: $display; font-weight: 800; font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: $lime; &--dark { color: $orange; } }
.title { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1.05; font-size: clamp(1.6rem, 7vw, 2.3rem); }
.sub { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.05rem; }
.head { background: $ink; color: $paper; border-radius: 24px; padding: 1.25rem; display: flex; flex-direction: column; gap: .6rem; }
.bar { height: 8px; border-radius: 999px; background: rgba($paper, .15); overflow: hidden; span { display: block; height: 100%; background: $lime; border-radius: 999px; transition: width .3s ease; } }
.card { background: $paper; border-radius: 24px; padding: 1.25rem; display: flex; flex-direction: column; gap: .9rem; }
.center { align-items: center; text-align: center; }
.badge { width: 3.25rem; height: 3.25rem; border-radius: 50%; display: grid; place-items: center; background: $ink; color: $lime; font-size: 1.4rem; }
.pill { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 54px; padding: .9rem 1.4rem; border: 0; border-radius: 999px; cursor: pointer;
  background: $orange; color: $lpb-white; font-family: $display; font-weight: 800; font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; text-decoration: none;
  &:disabled { opacity: .6; } &--soft { background: $ink; } &--set { width: 100%; } &:focus-visible { outline: 3px solid rgba($orange, .45); outline-offset: 3px; } }
.ghost { background: none; border: 0; min-height: 48px; font: inherit; font-weight: 700; color: rgba($ink, .65); cursor: pointer; &--light { color: $paper; border: 1.5px solid rgba($paper, .4); border-radius: 999px; padding: 0 1.1rem; } }
.link { color: $ink; font-weight: 700; text-decoration: underline; min-height: 44px; display: inline-flex; align-items: center; }
.list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .5rem;
  li { display: flex; align-items: baseline; gap: .6rem; background: $cream; border-radius: 14px; padding: .7rem .9rem; font-weight: 600; }
  span { font-family: $display; font-weight: 900; color: $orange; } small { margin-left: auto; color: rgba($ink, .6); font-weight: 500; white-space: nowrap; } }
.ex__name { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: clamp(1.4rem, 6vw, 1.9rem); line-height: 1.1; }
.ex__dose { font-weight: 700; color: rgba($ink, .7); }
.ex__coach { background: rgba($lime, .35); border-radius: 14px; padding: .7rem .9rem; font-size: .92rem; strong { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: .72rem; letter-spacing: .06em; } }
.ex__note { background: rgba($orange, .1); border-radius: 14px; padding: .7rem .9rem; font-size: .92rem; }
.tip { background: $ink; color: $paper; border-radius: 18px; padding: 1rem; display: flex; flex-direction: column; gap: .35rem;
  &__tag { font-family: $display; font-weight: 800; font-size: .68rem; letter-spacing: .1em; text-transform: uppercase; color: $lime; } &__last { font-size: .82rem; color: rgba($paper, .7); } }
.sets { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .75rem; }
.set { background: $cream; border-radius: 18px; padding: 1rem; display: flex; flex-direction: column; gap: .75rem; transition: opacity .2s;
  &.is-done { opacity: .6; } &__n { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: .85rem; }
  &__fields { display: flex; gap: .6rem; label { flex: 1; display: flex; flex-direction: column; gap: .3rem; font-size: .8rem; font-weight: 700; color: rgba($ink, .7); }
    input { font: inherit; font-size: max(1.15rem, 1em); font-weight: 700; min-height: 54px; padding: .6rem .8rem; border: 1.5px solid $lpb-taupe; border-radius: 14px; background: $lpb-white; color: $ink; width: 100%; box-sizing: border-box;
      &:focus-visible { outline: 3px solid rgba($orange, .35); border-color: $orange; } } } }
.rir { border: 0; padding: 0; margin: 0; display: flex; gap: .4rem; flex-wrap: wrap;
  legend { width: 100%; font-size: .8rem; font-weight: 700; color: rgba($ink, .7); margin-bottom: .35rem; padding: 0; }
  label { flex: 1; min-width: 44px; min-height: 44px; display: grid; place-items: center; border-radius: 12px; background: $lpb-white; border: 1.5px solid $lpb-line; font-family: $display; font-weight: 900; cursor: pointer; }
  input:checked + label { background: $ink; color: $lime; border-color: $ink; }
  input:focus-visible + label { outline: 3px solid rgba($orange, .45); } }
.sr { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
.edit { align-self: flex-start; background: none; border: 0; min-height: 54px; font: inherit; font-weight: 700; color: $orange; text-decoration: underline; cursor: pointer; }
.nav { display: flex; justify-content: space-between; align-items: center; gap: .75rem; > .pill { flex: 1; } }
.rest { position: fixed; inset: auto 0 0 0; z-index: 1100; background: $ink; color: $paper; border-radius: 26px 26px 0 0; padding: 1.25rem 16px calc(1.25rem + env(safe-area-inset-bottom));
  display: flex; flex-direction: column; align-items: center; gap: .5rem; box-shadow: 0 -20px 50px -10px rgba(0, 0, 0, .6);
  &__time { font-family: $display; font-weight: 900; font-size: 3.4rem; line-height: 1; font-variant-numeric: tabular-nums; }
  &__actions { display: flex; gap: .6rem; width: 100%; max-width: 480px; > .pill { flex: 1; } } }
.rest-enter-active, .rest-leave-active { transition: transform .35s cubic-bezier(.16, 1, .3, 1), opacity .2s; }
.rest-enter-from, .rest-leave-to { transform: translateY(100%); opacity: 0; }
@media (prefers-reduced-motion: reduce) { .rest-enter-active, .rest-leave-active, .bar span, .set { transition: none; } }
.rest .pill { background: $lpb-aqua; color: $ink; }
.pill--soft { background: $lpb-cream; color: $ink; }
</style>
