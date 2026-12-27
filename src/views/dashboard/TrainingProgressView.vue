<script setup lang="ts">
/** Mi progreso: la mejor serie de cada sesión, por ejercicio. */
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useStudentPreview } from '@/components/dashboard/studentPreview'
import { trainingService, type ProgressData } from '@/services/trainingService'

const data = ref<ProgressData | null>(null)
const preview = useStudentPreview()
const loading = ref(true)
const error = ref('')
onMounted(async () => {
  try { data.value = preview?.progress ?? (await trainingService.progress()).data.data } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos cargar tu progreso.'
  } finally { loading.value = false }
})
const date = (v: string) => new Date(v).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', timeZone: 'America/Guayaquil' })
const change = (h: { weight: number | null }[]) => {
  const first = h.find((x) => x.weight)?.weight, last = [...h].reverse().find((x) => x.weight)?.weight
  return first && last && h.length > 1 ? last - first : null
}
</script>

<template>
  <div class="prog">
    <p v-if="loading" class="muted">Cargando tu progreso…</p>
    <p v-else-if="error" class="alert" role="alert">{{ error }}</p>
    <template v-else>
      <section class="hero">
        <p class="kicker">Mi progreso</p>
        <h1 class="title">{{ data?.sessions ?? 0 }} sesiones</h1>
        <p>Lo que saca del estancamiento es registrar tus cargas y progresar con un plan.</p>
      </section>
      <p v-if="!data?.exercises?.length" class="card">Todavía no hay sesiones. <RouterLink :to="{ name: 'training-session' }">Entrena tu primera sesión →</RouterLink></p>
      <article v-for="e in data?.exercises" :key="e.name" class="card">
        <header>
          <h2>{{ e.name }}</h2>
          <span v-if="change(e.history) !== null" class="delta" :class="{ 'is-up': change(e.history)! > 0 }">{{ change(e.history)! > 0 ? '+' : '' }}{{ change(e.history) }} kg</span>
        </header>
        <ol>
          <li v-for="(h, i) in e.history.slice(-6)" :key="i"><span>{{ date(h.date) }} · S{{ h.week }}</span><strong>{{ h.weight ?? '–' }} kg × {{ h.reps ?? '–' }}</strong></li>
        </ol>
      </article>
    </template>
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino; $lime: $lpb-gold; $paper: $lpb-paper; $cream: $lpb-cream; $display: 'Montserrat', $font-sans;
.prog { display: flex; flex-direction: column; gap: 1rem; max-width: 720px; color: $ink; p { margin: 0; line-height: 1.55; } }
.muted { color: rgba($ink, .6); } .alert { background: $alert-error-bg; color: $alert-error; border-radius: 14px; padding: .8rem 1rem; }
.kicker { font-family: $display; font-weight: 800; font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: $lime; }
.title { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; font-size: clamp(1.8rem, 8vw, 2.6rem); }
.hero { background: $ink; color: $paper; border-radius: 26px; padding: 1.5rem 1.25rem; display: flex; flex-direction: column; gap: .5rem; p:last-child { color: rgba($paper, .8); } }
.card { background: $paper; border-radius: 22px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .7rem;
  header { display: flex; justify-content: space-between; gap: .75rem; align-items: center; } h2 { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: .95rem; }
  ol { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .35rem; }
  li { display: flex; justify-content: space-between; font-size: .9rem; background: $cream; border-radius: 12px; padding: .5rem .75rem; span { color: rgba($ink, .6); } } }
.delta { font-family: $display; font-weight: 900; font-size: .8rem; padding: .3rem .6rem; border-radius: 999px; background: $cream; &.is-up { background: $ink; color: $lime; } }
</style>
