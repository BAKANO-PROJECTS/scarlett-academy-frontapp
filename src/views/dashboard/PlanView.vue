<script setup lang="ts">
/** Mi plan: la Fase 1 completa, semana por semana, con lo hecho marcado. */
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useStudentPreview } from '@/components/dashboard/studentPreview'
import { trainingService, dayTitle, type TrainingData } from '@/services/trainingService'

const data = ref<TrainingData | null>(null)
const preview = useStudentPreview()
const loading = ref(true)
const error = ref('')
const week = ref(1)

onMounted(async () => {
  try {
    data.value = preview?.training ?? (await trainingService.plan()).data.data
    if (data.value.next) week.value = data.value.next.week
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos cargar tu plan.'
  } finally {
    loading.value = false
  }
})

const plan = computed(() => data.value?.plan ?? null)
const isDone = (w: number, s: number) => Boolean(data.value?.completed?.some((c) => c.week === w && c.session === s))
const isNext = (w: number, s: number) => data.value?.next?.week === w && data.value?.next?.session === s
const sessions = computed(() => (plan.value?.schedule[week.value - 1] ?? []).map((key, i) => ({ i, day: plan.value!.days.find((d) => d.key === key)! })))
const doneCount = computed(() => data.value?.completed?.length ?? 0)
const totalCount = computed(() => plan.value?.schedule.flat().length ?? 0)
</script>

<template>
  <div class="plan">
    <p v-if="loading" class="muted">Cargando tu plan…</p>
    <p v-else-if="error" class="alert" role="alert">{{ error }}</p>
    <section v-else-if="!plan" class="card">
      <h1 class="title">Aún no tienes plan</h1>
      <p>Tu Fase 1 aparece aquí cuando se confirma el pago de tu asesoría.</p>
    </section>

    <section v-else-if="plan.status === 'review'" class="card">
      <h1 class="title">Scarlett está revisando tu rutina</h1>
      <p>Vuelve a Mi asesoría para consultar el estado de tu plan.</p>
      <RouterLink to="/app" class="pill">Ir a Mi asesoría</RouterLink>
    </section>
    <template v-else>
      <section class="hero">
        <p class="kicker">Fase 1 · 4 semanas · {{ plan.place === 'gym' ? 'Gimnasio' : 'Casa' }}</p>
        <h1 class="title">{{ plan.title }}</h1>
        <p>{{ plan.reason }}</p>
        <div class="meter" role="progressbar" :aria-valuenow="doneCount" aria-valuemin="0" :aria-valuemax="totalCount" :aria-label="`${doneCount} de ${totalCount} sesiones`">
          <span :style="{ width: `${totalCount ? (doneCount / totalCount) * 100 : 0}%` }" />
        </div>
        <p class="small">{{ doneCount }} de {{ totalCount }} sesiones hechas</p>
        <p v-if="plan.coachNote" class="coach"><strong>Scarlett:</strong> {{ plan.coachNote }}</p>
        <RouterLink v-if="data?.next" :to="{ name: 'training-session' }" class="pill">Entrenar ahora <span aria-hidden="true">→</span></RouterLink>
      </section>

      <div class="tabs" role="tablist" aria-label="Semanas">
        <button v-for="w in data?.weeks" :key="w.week" type="button" role="tab" :aria-selected="week === w.week" class="tab" :class="{ 'is-on': week === w.week }" @click="week = w.week">
          <strong>Semana {{ w.week }}</strong><span>RIR {{ w.rir }}</span>
        </button>
      </div>
      <p :key="week" class="focus letts-change">{{ data?.weeks?.[week - 1]?.focus }}</p>

      <article v-for="s in sessions" :key="s.i" class="session" :class="{ 'is-done': isDone(week, s.i), 'is-next': isNext(week, s.i) }">
        <header>
          <h2>{{ dayTitle(s.day) }}</h2>
          <span v-if="isDone(week, s.i)" class="chip chip--ok">✓ Hecha</span>
          <span v-else-if="isNext(week, s.i)" class="chip">Siguiente</span>
        </header>
        <ul :key="s.day.key" class="letts-change">
          <li v-for="e in s.day.exercises" :key="e.id"><span>{{ e.name }}<em v-if="e.coachNote" class="ex-coach">Scarlett: {{ e.coachNote }}</em></span><small>{{ e.doseLabel }}</small></li>
        </ul>
        <RouterLink v-if="plan.status === 'active'" :to="{ name: 'training-session', query: { semana: week, sesion: s.i } }" class="link">
          {{ isDone(week, s.i) ? 'Repetir o corregir' : 'Entrenar esta sesión' }} →
        </RouterLink>
      </article>

      <section class="card">
        <h2 class="sub">Reglas de la Fase 1</h2>
        <ul class="rules">
          <li><strong>Progresión:</strong> cuando completas todas las series en el tope del rango al RIR indicado, subes la carga la siguiente sesión (2–5 %).</li>
          <li><strong>Calentamiento:</strong> 5 minutos de movimiento suave y 1–2 series ligeras del primer ejercicio.</li>
          <li><strong>Descansos:</strong> 2–3 min en los ejercicios grandes; 1–2 min en el resto.</li>
          <li><strong>Cardio:</strong> como salud y gasto diario, nunca como castigo por lo que comiste.</li>
        </ul>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino; $orange: $lpb-green; $lime: $lpb-gold; $paper: $lpb-paper; $cream: $lpb-cream; $display: 'Montserrat', $font-sans;
.plan { display: flex; flex-direction: column; gap: 1rem; max-width: 760px; color: $ink; p { margin: 0; line-height: 1.55; } }
.muted { color: rgba($ink, .6); } .alert { background: $alert-error-bg; color: $alert-error; border-radius: 14px; padding: .8rem 1rem; }
.kicker { font-family: $display; font-weight: 800; font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: $lime; }
.title { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1.05; font-size: clamp(1.7rem, 7vw, 2.5rem); }
.sub { margin: .5rem 0 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1rem; }
.hero { @include aurora; color: $paper; border-radius: 26px; padding: 1.5rem 1.25rem; display: flex; flex-direction: column; gap: .7rem; align-items: flex-start;
  > p:not(.kicker) { color: rgba($paper, .85); } .small { font-size: .82rem; color: rgba($paper, .65) !important; } }
.meter { width: 100%; height: 8px; border-radius: 999px; background: rgba($paper, .15); overflow: hidden; span { display: block; height: 100%; background: $lime; } }
.coach { background: rgba($lime, .14); color: $paper !important; border-radius: 14px; padding: .7rem .9rem; strong { color: $lime; } }
.ex-coach { display: block; font-style: normal; font-size: .8rem; color: $orange; margin-top: .15rem; }
.review { background: rgba($lime, .12); color: $lime !important; border-radius: 14px; padding: .7rem .9rem; font-weight: 600; }
.pill { display: inline-flex; align-items: center; gap: .5rem; min-height: 52px; padding: .85rem 1.4rem; border-radius: 999px; background: $orange; color: $lpb-white;
  font-family: $display; font-weight: 800; font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; text-decoration: none; }
.tabs { display: flex; gap: .5rem; overflow-x: auto; padding-bottom: .25rem; scrollbar-width: none; &::-webkit-scrollbar { display: none; } }
.tab { flex: 1 0 auto; min-width: 104px; min-height: 60px; display: flex; flex-direction: column; justify-content: center; gap: .15rem; padding: .6rem .9rem; border-radius: 16px; border: 0; background: $paper; color: $ink; cursor: pointer; font: inherit; text-align: left;
  strong { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: .82rem; } span { font-size: .75rem; color: rgba($ink, .6); }
  &.is-on { background: $ink; color: $paper; span { color: $lime; } } &:focus-visible { outline: 3px solid rgba($orange, .45); } }
.focus { font-weight: 700; color: rgba($ink, .7); }
.session { background: $paper; border-radius: 22px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .7rem; border: 2px solid transparent;
  transition: border-color .2s, opacity .22s;
  &.is-next { border-color: $orange; } &.is-done { opacity: .75; }
  header { display: flex; justify-content: space-between; align-items: center; gap: .75rem; } h2 { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1rem; }
  ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .4rem; }
  li { display: flex; justify-content: space-between; gap: .75rem; font-size: .92rem; small { color: rgba($ink, .6); white-space: nowrap; } } }
.chip { font-family: $display; font-weight: 800; font-size: .68rem; text-transform: uppercase; letter-spacing: .06em; padding: .3rem .65rem; border-radius: 999px; background: $orange; color: $lpb-white; white-space: nowrap;
  &--ok { background: $ink; color: $lime; } }
.link { align-self: flex-start; color: $orange; font-weight: 800; text-decoration: none; min-height: 40px; display: inline-flex; align-items: center; }
.card { background: $paper; border-radius: 22px; padding: 1.25rem; display: flex; flex-direction: column; gap: .7rem; }
.rules { margin: 0; padding-left: 1.1rem; display: flex; flex-direction: column; gap: .45rem; font-size: .92rem; }
.hero .pill { background: $lpb-aqua; color: $ink; }
</style>
