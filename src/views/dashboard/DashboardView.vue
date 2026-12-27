<script setup lang="ts">
/**
 * "Mi asesoría": lo que la clienta necesita saber después de pagar, con datos
 * reales de su formulario. Celular primero.
 */
import { computed, onMounted, ref } from 'vue'
import PlanWelcome from '@/components/coaching/PlanWelcome.vue'
import OpeningNotice from '../CoachingView/OpeningNotice.vue'
import { RouterLink } from 'vue-router'
import { coachingService, type MyCoaching } from '@/services/coachingService'
import { trainingService, dayTitle, type TrainingData } from '@/services/trainingService'
import { optionLabel } from '@/config/coaching'
import { useCloudinary } from '@/composables/useCloudinary'
import { useStudentPreview } from '@/components/dashboard/studentPreview'

const { scarlett } = useCloudinary()
const photo = scarlett('portrait', { w: 200, h: 200, crop: 'fill', gravity: 'face' })

const data = ref<MyCoaching | null>(null)
const preview = useStudentPreview()
const training = ref<TrainingData | null>(null)
const nextDay = computed(() => {
  const t = training.value
  if (!t?.plan || !t.next) return null
  return t.plan.days.find((d) => d.key === t.next!.dayKey) ?? null
})
const loading = ref(true)
const error = ref('')

const firstName = computed(() => data.value?.name?.split(/\s+/)[0] ?? '')
const intake = computed(() => data.value?.intake ?? null)
const paid = computed(() => intake.value?.status === 'paid')
const date = (v: string | null | undefined) => v
  ? new Date(v).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Guayaquil' })
  : ''
const activeAccess = computed(() => Boolean(data.value?.accessUntil && new Date(data.value.accessUntil) > new Date()))

/** Etapa actual: formulario → pago → Scarlett lo revisa → plan en esta misma página (WhatsApp y correo solo avisan). */
const steps = computed(() => {
  const timeline = [
  { title: 'Formulario recibido', text: intake.value ? `Lo llenaste el ${date(intake.value.createdAt)}.` : '', done: Boolean(intake.value) },
  { title: 'Pago confirmado', text: intake.value?.paidAt ? `Asesoría ${intake.value.plan}, el ${date(intake.value.paidAt)}.` : 'Elige tu plan para empezar.', done: paid.value },
  { title: 'Scarlett revisa tus respuestas', text: intake.value?.reviewed ? 'Ya las revisó.' : 'Lee tu formulario antes de armar tu plan.', done: Boolean(intake.value?.reviewed) },
  { title: 'Tu Fase 1 aparece aquí', text: 'Tus primeras 4 semanas, en esta página. Te avisamos por WhatsApp y correo cuando esté lista.', done: false },
  ]
  if (intake.value?.paidAt && new Date(intake.value.paidAt) <= new Date(intake.value.createdAt)) {
    return [timeline[1]!, timeline[0]!, ...timeline.slice(2)]
  }
  return timeline
})

onMounted(async () => {
  if (preview) {
    data.value = preview.account
    training.value = preview.training
    loading.value = false
    return
  }
  try {
    const res = await coachingService.mine()
    data.value = res.data.data
    if (!res.data.data.pendingIntake && res.data.data.intake?.status === 'paid') {
      try { training.value = (await trainingService.plan()).data.data } catch { /* el plan se verá en Mi plan */ }
    }
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos cargar tu asesoría.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="mine">
    <p v-if="loading" class="mine__muted" aria-live="polite">Cargando tu asesoría…</p>
    <p v-else-if="error" class="mine__error" role="alert">{{ error }}</p>

    <template v-else-if="data">
      <PlanWelcome v-if="data.welcome && activeAccess && (data.pendingIntake || !training?.plan)"
        :welcome="data.welcome" :place="data.pendingIntake ? undefined : intake?.answers.place">
        <RouterLink v-if="data.pendingIntake" to="/app/cuestionario" class="pill">Empezar mi cuestionario →</RouterLink>
      </PlanWelcome>
      <section class="hello">
        <p class="kicker">{{ paid ? `Asesoría ${intake?.plan}` : 'Tu cuenta' }}</p>
        <h1>Hola{{ firstName ? `, ${firstName}` : '' }}.</h1>
        <p v-if="activeAccess">Tu acceso está activo hasta el <strong>{{ date(data.accessUntil) }}</strong>.</p>
        <p v-else-if="intake && !paid">Tu formulario está guardado. Elige tu plan para que Scarlett empiece a armarlo.</p>
        <p v-else>Todavía no tienes una asesoría activa.</p>
        <RouterLink v-if="data.pendingIntake && !data.welcome" to="/app/cuestionario" class="pill">Completar mi cuestionario <span aria-hidden="true">→</span></RouterLink>
        <RouterLink v-else-if="!paid && !data.pendingIntake" :to="{ name: 'coaching' }" class="pill">{{ intake ? 'Elegir mi plan' : 'Empezar mi asesoría' }} <span aria-hidden="true">↘</span></RouterLink>
      </section>

      <OpeningNotice v-if="!preview && (data.pendingIntake || (paid && activeAccess))" />
      <section v-if="training?.plan" class="next" aria-labelledby="next-title">
        <template v-if="training.plan.status === 'review'">
          <p class="kicker">Tu plan</p>
          <h2 id="next-title">Scarlett lo está revisando</h2>
          <p>Por lo que marcaste en tu formulario, lo revisa antes de que empieces. Te avisamos cuando esté listo.</p>
        </template>
        <template v-else-if="nextDay && training.next">
          <p class="kicker">Tu próxima sesión · Semana {{ training.next.week }}</p>
          <h2 id="next-title">{{ dayTitle(nextDay) }}</h2>
          <p>{{ nextDay.exercises.length }} ejercicios · {{ training.plan.place === 'gym' ? 'Gimnasio' : 'Casa' }}</p>
          <RouterLink :to="{ name: 'training-session' }" class="pill">Entrenar ahora <span aria-hidden="true">→</span></RouterLink>
          <RouterLink :to="{ name: 'training-plan' }" class="next__link">Ver mi plan completo</RouterLink>
        </template>
        <template v-else>
          <p class="kicker">Fase 1</p>
          <h2 id="next-title">¡Completaste tus 4 semanas!</h2>
          <p>Scarlett ajusta tu Fase 2 con lo que registraste.</p>
        </template>
      </section>

      <PlanWelcome v-if="data.welcome && activeAccess && training?.plan && !data.pendingIntake"
        :welcome="data.welcome" :place="intake?.answers.place" />

      <section v-if="intake && !data.pendingIntake" class="block" aria-labelledby="etapa">
        <h2 id="etapa">En qué va tu plan</h2>
        <ol class="steps">
          <li v-for="(s, i) in steps" :key="s.title" :class="{ 'is-done': s.done }">
            <span class="steps__n" aria-hidden="true">{{ s.done ? '✓' : i + 1 }}</span>
            <div><strong>{{ s.title }}</strong><p>{{ s.text }}</p></div>
          </li>
        </ol>
      </section>

      <section v-if="intake && !data.pendingIntake" class="block" aria-labelledby="resumen">
        <h2 id="resumen">Lo que nos contaste</h2>
        <dl class="facts">
          <div><dt>Objetivo</dt><dd>{{ optionLabel('goal', intake.answers.goal) }}</dd></div>
          <div><dt>Dónde entrenas</dt><dd>{{ optionLabel('place', intake.answers.place) }}</dd></div>
          <div><dt>Días por semana</dt><dd>{{ optionLabel('days', intake.answers.days) }}</dd></div>
        </dl>
      </section>

      <section class="sign">
        <img :src="photo" alt="" width="64" height="64" />
        <div>
          <p><strong>¿Dudas?</strong> Escríbenos y te respondemos.</p>
          <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino;
$display: 'Montserrat', $font-sans;

.mine { display: flex; flex-direction: column; gap: 1rem; max-width: 720px; color: $ink; font-family: $font-sans;
  p { margin: 0; line-height: 1.6; }
  &__muted { color: rgba($ink, .6); } &__error { color: $alert-error; background: $alert-error-bg; padding: .9rem 1rem; border-radius: 16px; } }

.kicker { font-family: $display; font-weight: 800; font-size: .7rem; letter-spacing: .14em; text-transform: uppercase; color: $lpb-gold; }
.hello { @include aurora; color: $lpb-paper; border-radius: 28px; padding: 1.75rem 1.25rem; display: flex; flex-direction: column; gap: .75rem; align-items: flex-start;
  h1 { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1; font-size: clamp(2.2rem, 9vw, 3.2rem); }
  p { color: rgba($lpb-paper, .85); } strong { color: $lpb-gold; } }
.pill { display: inline-flex; align-items: center; justify-content: center; gap: .75rem; min-height: 54px; padding: .9rem 1.5rem; border-radius: 999px; margin-top: .25rem;
  background: $lpb-green; color: $lpb-white; font-family: $display; font-weight: 800; font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; text-decoration: none; &:hover { background: $lpb-vino-light; } }

.next { background: $lpb-paper; border: 2px solid $lpb-green; border-radius: 24px; padding: 1.25rem; display: flex; flex-direction: column; gap: .6rem; align-items: flex-start;
  .kicker { color: $lpb-green; } h2 { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.3rem; } p { color: rgba($ink, .75); }
  &__link { color: $ink; font-weight: 700; text-decoration: underline; min-height: 40px; display: inline-flex; align-items: center; } }
.block { background: $lpb-paper; border-radius: 24px; padding: 1.25rem;
  h2 { margin: 0 0 1rem; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.05rem; } }
.steps { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .65rem;
  li { display: flex; gap: .85rem; align-items: flex-start; } p { font-size: .92rem; color: rgba($ink, .7); }
  &__n { flex-shrink: 0; width: 2rem; height: 2rem; border-radius: 50%; display: grid; place-items: center; background: $lpb-cream; font-family: $display; font-weight: 900; font-size: .9rem; }
  .is-done .steps__n { background: $ink; color: $lpb-gold; } }
.facts { margin: 0; display: flex; flex-direction: column; gap: .6rem;
  div { background: $lpb-cream; border-radius: 16px; padding: .8rem 1rem; } dt { font-size: .78rem; color: rgba($ink, .6); } dd { margin: 0; font-weight: 700; } }
.sign { display: flex; align-items: center; gap: .9rem; background: $ink; color: $lpb-paper; border-radius: 20px; padding: 1rem;
  img { border-radius: 50%; flex-shrink: 0; } a { color: $lpb-gold; font-weight: 600; word-break: break-all; } }
@media (min-width: 760px) { .hello { padding: 2.5rem; } .block { padding: 1.75rem; } .facts { flex-direction: row; > * { flex: 1 1 0; } } }
.hello .pill { background: $lpb-aqua; color: $ink; &:hover { background: $lpb-white; } }
</style>
