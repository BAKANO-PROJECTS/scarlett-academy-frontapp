<script setup lang="ts">
/**
 * "Mi asesoría": lo que la clienta necesita saber después de pagar, con datos
 * reales de su formulario. Celular primero.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import PlanWelcome from '@/components/coaching/PlanWelcome.vue'
import { RouterLink } from 'vue-router'
import { coachingService, type MyCoaching } from '@/services/coachingService'
import { trainingService, dayTitle, type TrainingData } from '@/services/trainingService'
import { accessDate, COACHING_LAUNCH, optionLabel, PLAN_COPY } from '@/config/coaching'
import { useUserStore } from '@/stores/user'
import { useCloudinary } from '@/composables/useCloudinary'
import { useStudentPreview } from '@/components/dashboard/studentPreview'

const { scarlett } = useCloudinary()
const photo = scarlett('portrait', { w: 200, h: 200, crop: 'fill', gravity: 'face' })

const data = ref<MyCoaching | null>(null)
const preview = useStudentPreview()
const user = useUserStore()
const training = ref<TrainingData | null>(null)
const nextDay = computed(() => {
  const t = training.value
  if (!t?.plan || !t.next) return null
  return t.plan.days.find((d) => d.key === t.next!.dayKey) ?? null
})
const loading = ref(true)
const failed = ref(false)
const planFailed = ref(false)
const heading = ref<HTMLElement>()
let disposed = false
onBeforeUnmount(() => { disposed = true })

const firstName = computed(() => data.value?.name?.split(/\s+/)[0] ?? '')
const intake = computed(() => data.value?.intake ?? null)
const paid = computed(() => intake.value?.status === 'paid')
const planName = computed(() => {
  if (data.value?.pendingIntake) return PLAN_COPY.find(plan => plan.id === data.value?.welcome?.plan)?.brand
  if (!paid.value) return null
  return PLAN_COPY.find(plan => plan.name === intake.value?.plan)?.brand ?? intake.value?.plan
})
const beforeLaunch = computed(() => !preview && (paid.value || data.value?.pendingIntake) && Date.now() < Date.parse(COACHING_LAUNCH))
const accessHelp = 'mailto:team@scarlettcordova.com?subject=Consulta%20sobre%20la%20vigencia%20de%20mi%20asesor%C3%ADa'
const activeAccess = computed(() => Boolean(data.value?.accessUntil && new Date(data.value.accessUntil) > new Date()))

/** Etapa actual: formulario → pago → Scarlett lo revisa → plan en esta misma página (WhatsApp y correo solo avisan). */
const steps = computed(() => {
  const timeline = [
  { title: 'Formulario recibido', text: intake.value?.createdAt ? `Lo llenaste el ${accessDate(intake.value.createdAt)}.` : '', done: Boolean(intake.value) },
  { title: paid.value ? 'Pago confirmado' : 'Pago pendiente', text: intake.value?.paidAt ? `Asesoría ${planName.value}, el ${accessDate(intake.value.paidAt)}.` : 'Elige tu plan para empezar.', done: paid.value },
  { title: 'Scarlett revisa tus respuestas', text: intake.value?.reviewed ? 'Ya las revisó.' : 'Lee tu formulario antes de armar tu plan.', done: Boolean(intake.value?.reviewed) },
  { title: 'Fase 1', text: training.value?.plan?.status === 'active' ? 'Ya puedes consultar tus primeras 4 semanas en Mi plan.' : 'Te avisaremos por WhatsApp y correo cuando esté lista.', done: training.value?.plan?.status === 'active' },
  ]
  if (intake.value?.paidAt && new Date(intake.value.paidAt) <= new Date(intake.value.createdAt)) {
    return [timeline[1]!, timeline[0]!, ...timeline.slice(2)]
  }
  return timeline
})

async function load() {
  loading.value = true
  failed.value = false
  planFailed.value = false
  if (preview) {
    data.value = preview.account
    training.value = preview.training
    loading.value = false
    return
  }
  try {
    const res = await coachingService.mine()
    if (disposed || !user.isAuthenticated) return
    data.value = res.data.data
    if (!data.value) throw new Error()
    user.setUser({ accessUntil: data.value.accessUntil })
    if (activeAccess.value && !data.value.pendingIntake && paid.value) {
      try { training.value = (await trainingService.plan()).data.data } catch { planFailed.value = true }
    }
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
async function retry() {
  await load()
  await nextTick()
  heading.value?.focus()
}
onMounted(load)
</script>

<template>
  <div class="mine">
    <div v-if="loading" class="placeholder" role="status" aria-label="Cargando tu asesoría">
      <div></div><div></div>
    </div>
    <section v-else-if="failed" class="block unavailable">
      <div role="alert">
        <h1 ref="heading" tabindex="-1">No pudimos cargar tu asesoría</h1>
        <p>Revisa tu conexión y vuelve a intentarlo. Si el problema continúa, escríbenos.</p>
      </div>
      <button type="button" class="pill" @click="retry">
        <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Reintentar
      </button>
      <a href="mailto:team@scarlettcordova.com">Contactar al equipo</a>
    </section>

    <template v-else-if="data">
      <section class="hello">
        <p v-if="planName" class="kicker">Asesoría · {{ planName }}</p>
        <h1 ref="heading" tabindex="-1">Hola{{ firstName ? `, ${firstName}` : '' }}.</h1>
        <template v-if="activeAccess && data.accessUntil">
          <dl class="dates">
            <div v-if="beforeLaunch">
              <dt>Inicio del programa</dt>
              <dd><time :datetime="COACHING_LAUNCH">{{ accessDate(COACHING_LAUNCH) }}</time></dd>
            </div>
            <div>
              <dt>Acceso registrado hasta</dt>
              <dd><time :datetime="data.accessUntil">{{ accessDate(data.accessUntil) }}</time></dd>
            </div>
          </dl>
          <p v-if="data.pendingIntake">Completa tu cuestionario para que Scarlett prepare tu rutina.</p>
          <p v-else-if="beforeLaunch && !training?.plan && !planFailed">Te avisaremos cuando tu plan esté listo.</p>
        </template>
        <p v-else-if="paid && data.accessUntil">Tu acceso terminó el {{ accessDate(data.accessUntil) }}.</p>
        <p v-else-if="intake && !paid">Tu formulario está guardado. Elige tu plan para que Scarlett empiece a armarlo.</p>
        <p v-else>Todavía no tienes una asesoría activa.</p>
        <RouterLink v-if="data.pendingIntake" to="/app/cuestionario" class="pill">Completar mi cuestionario <span aria-hidden="true">→</span></RouterLink>
        <RouterLink v-else-if="!paid && !activeAccess" :to="{ name: 'coaching' }" class="pill">{{ intake ? 'Elegir mi plan' : 'Empezar mi asesoría' }} <span aria-hidden="true">↘</span></RouterLink>
        <a v-if="activeAccess && beforeLaunch" class="date-help" :href="accessHelp">Consultar mi fecha de acceso</a>
      </section>

      <section v-if="planFailed" class="block unavailable" role="alert">
        <h2>No pudimos cargar tu rutina</h2>
        <button type="button" class="pill" @click="retry">Reintentar</button>
      </section>
      <section v-else-if="training?.plan" class="next" aria-labelledby="next-title">
        <template v-if="training.plan.status === 'review'">
          <p class="kicker">Tu plan</p>
          <h2 id="next-title">Scarlett lo está revisando</h2>
          <p>Scarlett revisará tus respuestas antes de que empieces. Aquí podrás consultar el estado de tu rutina.</p>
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

      <PlanWelcome v-if="data.welcome && activeAccess"
        :welcome="data.welcome" :place="data.pendingIntake ? undefined : intake?.answers.place" />

      <section v-if="intake && !data.pendingIntake && (!paid || activeAccess) && !planFailed" class="block" aria-labelledby="etapa">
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
          <div><dt>Días por semana</dt><dd>{{ intake.answers.daysPerWeek ?? optionLabel('days', intake.answers.days) }}</dd></div>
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
  overflow-wrap: anywhere;
  p { margin: 0; line-height: 1.6; }
  :focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
  .pill:focus-visible { outline-color: $ink; }
  .hello .pill:focus-visible { outline-color: $lpb-crema; }
  h1:focus-visible { outline: none; }
}
.placeholder { display: flex; flex-direction: column; gap: 1rem;
  div { height: 18rem; border-radius: 24px; background: $lpb-line; }
  div + div { background: $lpb-paper; height: 12rem; }
}
.unavailable { display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;
  h1, h2 { font: 600 1.8rem/1.12 $font-display; letter-spacing: -.035em; margin: 0 0 .65rem; text-transform: none; }
  a { color: $ink; font-weight: 700; min-height: 44px; display: inline-flex; align-items: center; text-decoration: underline; text-underline-offset: .2em; }
}
.dates { display: flex; flex-wrap: wrap; gap: .85rem; margin: .35rem 0 0; width: 100%;
  div { flex: 1 1 13rem; border-top: 1px solid rgba($lpb-crema, .35); padding-top: .8rem; }
  dt { font-size: .85rem; color: $lpb-crema; }
  dd { margin: .3rem 0 0; color: $lpb-aqua; font-weight: 750; font-size: 1.08rem; }
}
.date-help { display: inline-flex; align-items: center; min-height: 44px; color: $lpb-crema; font-size: .9rem;
  font-weight: 650; text-decoration: underline; text-underline-offset: .25em; }

.kicker { font-family: $display; font-weight: 800; font-size: .7rem; letter-spacing: .14em; text-transform: uppercase; color: $lpb-gold; }
.hello { @include aurora; color: $lpb-paper; border-radius: 28px; padding: 1.75rem 1.25rem; display: flex; flex-direction: column; gap: .75rem; align-items: flex-start;
  h1 { margin: 0; font-family: $font-display; font-weight: 600; letter-spacing: -.035em; line-height: 1.08; font-size: clamp(2.2rem, 9vw, 3.2rem); }
  p { color: rgba($lpb-paper, .85); } strong { color: $lpb-gold; } }
.pill { display: inline-flex; align-items: center; justify-content: center; gap: .75rem; min-height: 54px; padding: .9rem 1.5rem; border-radius: 999px; margin-top: .25rem;
  background: $lpb-green; color: $lpb-white; font-family: $display; font-weight: 800; font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; text-decoration: none; &:hover { background: $lpb-vino-light; } }

.next { background: $lpb-paper; border: 2px solid $lpb-green; border-radius: 24px; padding: 1.25rem; display: flex; flex-direction: column; gap: .6rem; align-items: flex-start;
  .kicker { color: $lpb-green; } h2 { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.3rem; } p { color: rgba($ink, .75); }
  &__link { color: $ink; font-weight: 700; text-decoration: underline; min-height: 40px; display: inline-flex; align-items: center; } }
.block { background: $lpb-paper; border-radius: 24px; padding: 1.25rem;
  h2 { margin: 0 0 1rem; font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.05rem; } }
.steps { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .65rem;
  li { display: flex; gap: .85rem; align-items: flex-start; } p { font-size: .92rem; color: $lpb-muted; }
  &__n { flex-shrink: 0; width: 2rem; height: 2rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: $lpb-cream; font-family: $display; font-weight: 900; font-size: .9rem; }
  .is-done .steps__n { background: $ink; color: $lpb-gold; } }
.facts { margin: 0; display: flex; flex-direction: column; gap: .6rem;
  div { background: $lpb-cream; border-radius: 16px; padding: .8rem 1rem; } dt { font-size: .78rem; color: $lpb-muted; } dd { margin: 0; font-weight: 700; } }
.sign { display: flex; align-items: center; gap: .9rem; background: $ink; color: $lpb-paper; border-radius: 20px; padding: 1rem;
  img { border-radius: 50%; flex-shrink: 0; } a { color: $lpb-gold; font-weight: 600; word-break: break-all; } }
@media (min-width: 760px) { .hello { padding: 2.5rem; } .block { padding: 1.75rem; } .facts { flex-direction: row; > * { flex: 1 1 0; } } }
.hello .pill { background: $lpb-aqua; color: $ink; &:hover { background: $lpb-white; } }
@media (prefers-reduced-motion: no-preference) {
  .placeholder { animation: pulse 1.2s ease-in-out infinite alternate; }
  .pill { transition: transform .18s ease; &:active { transform: scale(.98); } }
}
@keyframes pulse { to { opacity: .55; } }
</style>
