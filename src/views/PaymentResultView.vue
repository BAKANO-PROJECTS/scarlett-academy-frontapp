<script setup lang="ts">
/**
 * Vuelta de PayPhone (/pay-response): confirma el pago y le dice a la clienta
 * qué sigue. Pensada para el celular, que es donde paga casi todo el mundo.
 */
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { paymentService, type ConfirmPaymentResponse } from '@/services/paymentService'
import { useCloudinary } from '@/composables/useCloudinary'
import PlanWelcome from '@/components/coaching/PlanWelcome.vue'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'

const route = useRoute()
const router = useRouter()
const { scarlett } = useCloudinary()
const photo = scarlett('portrait', { w: 240, h: 240, crop: 'fill', gravity: 'face' })

const status = ref<'loading' | 'success' | 'error'>('loading')
const message = ref('')
const result = ref<(ConfirmPaymentResponse & { accessUntil?: string | null; trial?: boolean }) | null>(null)
const clientTxId = ref('')
const sending = ref(false)
const resendState = ref<'idle' | 'ok' | 'error'>('idle')
const copied = ref(false)

const welcome = computed(() => result.value?.trial ? null : result.value?.welcome)
const until = computed(() => result.value?.accessUntil
  ? new Date(result.value.accessUntil).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Guayaquil' })
  : '')

onMounted(async () => {
  const { id, clientTransactionId, ctoken } = route.query
  if (ctoken !== undefined) {
    const cleanQuery = { ...route.query }
    delete cleanQuery.ctoken
    void router.replace({ query: cleanQuery })
  }
  if (typeof id !== 'string' || typeof clientTransactionId !== 'string') {
    status.value = 'error'
    message.value = 'Los datos de la transacción no son válidos.'
    return
  }
  clientTxId.value = clientTransactionId
  try {
    const { data } = await paymentService.confirmPayment(id, clientTransactionId, typeof ctoken === 'string' ? ctoken : undefined)
    result.value = data.data
    status.value = data.data.status === 'approved' ? 'success' : 'error'
    if (status.value === 'success' && data.data.needsIntake) {
      try {
        localStorage.removeItem('coaching-intake-saved')
        sessionStorage.removeItem('letts-routine')
      } catch { /* navegación privada */ }
    }
    if (status.value === 'error') message.value = 'No pudimos confirmar tu pago. Si se hizo el cargo, escríbenos y lo revisamos.'
  } catch (err: unknown) {
    status.value = 'error'
    message.value = (err as { message?: string }).message || 'Ocurrió un error al confirmar el pago.'
  }
})

function showAccess() {
  document.querySelector<HTMLVideoElement>('.result video')?.pause()
  const target = document.getElementById('acceso')
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'start' })
}

async function resend() {
  if (sending.value) return
  sending.value = true
  try {
    await paymentService.resendWelcome(clientTxId.value)
    resendState.value = 'ok'
  } catch {
    resendState.value = 'error'
  } finally {
    sending.value = false
  }
}

async function copyPassword() {
  if (!result.value?.plainPassword) return
  try {
    await navigator.clipboard.writeText(result.value.plainPassword)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch { /* sin permiso de portapapeles: la clave sigue visible */ }
}
</script>

<template>
  <main class="result">
    <RouterLink :to="{ name: 'home' }" class="result__brand" aria-label="Lett’s by Scarlett Córdova, inicio"><BrandWordmark size="sm" /></RouterLink>

    <section v-if="status === 'loading'" class="card card--center" aria-live="polite">
      <span class="spinner" aria-hidden="true" />
      <h1 class="title">Confirmando tu pago…</h1>
      <p>No cierres esta pantalla.</p>
    </section>

    <section v-else-if="status === 'success'" class="card" aria-live="polite">
      <span v-if="!welcome" class="badge" aria-hidden="true">✓</span>
      <h1 v-if="result?.trial" class="title">Tu prueba <span>empezó.</span></h1>
      <h1 v-else-if="welcome" class="approved">✓ Pago confirmado</h1>
      <h1 v-else class="title">Pago <span>confirmado.</span></h1>
      <PlanWelcome v-if="welcome" :welcome="welcome" receipt>
        <a class="pill" href="#acceso" @click.prevent="showAccess">Ver mi acceso ↓</a>
      </PlanWelcome>
      <p v-if="result?.trial" class="lead">
        Tienes 7 días gratis<template v-if="until">, hasta el <strong>{{ until }}</strong></template>. <template v-if="result.trialReversed">Se anuló la verificación de $1.</template>
        <template v-else>Si el cargo de verificación de $1 sigue pendiente, escríbenos a team@scarlettcordova.com.</template>
        <template v-if="result.renewalActive !== false">Puedes cancelar antes desde tu cuenta para evitar el primer cobro.</template>
      </p>
      <p id="acceso" class="lead" tabindex="-1">
        <template v-if="result?.bonusDays">Tu primer mes cuenta desde el 11 de enero e incluye una semana extra. Tienes acceso hasta el <strong>{{ until }}</strong>.<template v-if="result.renewalActive"> Ese día se renueva tu plan.</template></template>
        <template v-else-if="!result?.trial">Tu asesoría está activa<template v-if="until"> hasta el <strong>{{ until }}</strong></template>.</template>
        <template v-if="result?.email"> El correo de tu cuenta es <strong>{{ result.email }}</strong>.</template>
        <template v-if="result?.emailSent"> Revisa tu bandeja de entrada.</template>
      </p>

      <div v-if="result?.plainPassword" class="creds">
        <p class="creds__tag">Tu acceso</p>
        <p><span>Correo</span><strong>{{ result.email }}</strong></p>
        <p><span>Contraseña</span><strong class="mono">{{ result.plainPassword }}</strong></p>
        <button type="button" class="creds__copy" @click="copyPassword">{{ copied ? 'Copiada ✓' : 'Copiar contraseña' }}</button>
        <small>Cámbiala cuando entres por primera vez.</small>
      </div>

      <p v-if="result?.renewalActive === false" class="lead">No se activó la renovación automática. Si tienes dudas, escribe a team@scarlettcordova.com.</p>
      <template v-if="result?.needsIntake">
        <h2 class="subtitle">Solo falta tu cuestionario</h2>
        <p class="lead">Si eres nueva, crea tu contraseña desde el enlace que recibirás en el correo del pago. Si ya tenías cuenta, usa tu contraseña habitual. Encontrarás el cuestionario en Mi asesoría.</p>
        <RouterLink to="/app/cuestionario" class="pill">Completar mi cuestionario <span aria-hidden="true">→</span></RouterLink>
        <RouterLink to="/recuperar-contrasena" class="link">Recuperar contraseña</RouterLink>
      </template>
      <RouterLink v-else-if="result?.needsIntake === false" to="/app" class="pill">Ir a Mi asesoría <span aria-hidden="true">→</span></RouterLink>
      <template v-else>
      <h2 class="subtitle">Lo que sigue</h2>
      <ol class="steps">
        <li><span>1</span><div><strong>Scarlett revisa tu formulario</strong><p>Lee tus respuestas antes de armar tu plan.</p></div></li>
        <li><span>2</span><div><strong>Tu Fase 1 aparece en tu cuenta</strong><p>Cuatro semanas pensadas para ti, en "Mi asesoría".</p></div></li>
        <li><span>3</span><div><strong>Te avisamos cuando esté lista</strong><p>Por WhatsApp y correo, solo para avisarte.</p></div></li>
      </ol>

      <RouterLink :to="{ name: 'login' }" class="pill">Entrar a mi cuenta <span aria-hidden="true">→</span></RouterLink>

      </template>
      <div class="resend">
        <span>¿No te llegó el correo?</span>
        <button type="button" :disabled="sending" @click="resend">{{ sending ? 'Enviando…' : 'Reenviarlo' }}</button>
        <p v-if="resendState === 'ok'" role="status">Listo, revisa tu bandeja y la carpeta de spam.</p>
        <p v-if="resendState === 'error'" role="alert">No pudimos reenviarlo. Escríbenos a team@scarlettcordova.com.</p>
      </div>

      <div class="sign">
        <img :src="photo" alt="" width="56" height="56" />
        <p><strong>Con amor, Scarlett</strong><br /><span>@scarlettcordova9</span></p>
      </div>
    </section>

    <section v-else class="card" role="alert">
      <span class="badge badge--error" aria-hidden="true">!</span>
      <h1 class="title">No pudimos <span>confirmarlo.</span></h1>
      <p class="lead">{{ message }}</p>
      <a class="pill" href="mailto:team@scarlettcordova.com">Escribir a soporte</a>
      <RouterLink :to="{ name: 'coaching' }" class="link">Volver a las asesorías</RouterLink>
    </section>
  </main>
</template>

<style scoped lang="scss">
$ink: $lpb-vino;
$orange: $lpb-green;
$lime: $lpb-gold;
$paper: $lpb-paper;
$display: 'Montserrat', $font-sans;

.result {
  min-height: 100svh; display: flex; flex-direction: column; align-items: center; gap: 1.5rem;
  padding: max(1.25rem, env(safe-area-inset-top)) 16px calc(2rem + env(safe-area-inset-bottom));
  @include aurora; color: $paper; font-family: $font-sans;
  &__brand { align-self: flex-start; color: $paper; }
}

.card { --wordmark-accent: #{$lpb-amber};
  width: min(100%, 520px); background: $paper; color: $ink; border-radius: 28px; padding: 1.75rem 1.25rem 2rem;
  display: flex; flex-direction: column; gap: 1.1rem;
  p { margin: 0; line-height: 1.6; }
  &--center { align-items: center; text-align: center; }
}

.approved { font: 700 1rem/1.2 $font-sans; color: $letts-canela; }
.card > .welcome { margin-inline: -.7rem; }
.badge { width: 3.5rem; height: 3.5rem; border-radius: 50%; display: grid; place-items: center; background: $lime; color: $ink; font-family: $display; font-weight: 900; font-size: 1.6rem;
  &--error { background: $orange; color: $lpb-white; } }
.title { margin: 0; font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1; font-size: clamp(2rem, 9vw, 2.8rem); span { color: $lpb-amber; } }
.lead { color: rgba($ink, .78); font-size: 1.02rem; }
.subtitle { margin: .5rem 0 0; font-family: $display; font-weight: 800; font-size: .72rem; text-transform: uppercase; letter-spacing: .12em; color: rgba($ink, .6); }

.creds { background: $ink; color: $paper; border-radius: 20px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .5rem;
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; color: $lime; }
  p { display: flex; flex-direction: column; span { font-size: .78rem; color: rgba($paper, .6); } strong { font-size: 1.02rem; word-break: break-all; } }
  .mono { font-family: ui-monospace, Menlo, monospace; letter-spacing: .04em; }
  &__copy { align-self: flex-start; min-height: 44px; padding: .6rem 1.1rem; border-radius: 999px; border: 1.5px solid rgba($paper, .5); background: none; color: $paper; font: inherit; font-weight: 600; cursor: pointer; &:hover { background: rgba($paper, .1); } }
  small { color: rgba($paper, .6); font-size: .8rem; } }

.steps { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .75rem;
  li { display: flex; gap: .85rem; align-items: flex-start; background: $lpb-cream; border-radius: 18px; padding: .9rem 1rem; }
  span { flex-shrink: 0; width: 2rem; height: 2rem; border-radius: 50%; background: $ink; color: $lime; font-family: $display; font-weight: 900; display: grid; place-items: center; }
  strong { font-weight: 700; } p { font-size: .92rem; color: rgba($ink, .7); } }

.pill { display: inline-flex; align-items: center; justify-content: center; gap: .75rem; min-height: 56px; padding: 1rem 1.75rem; border-radius: 999px;
  background: $orange; color: $lpb-white; font-family: $display; font-weight: 800; font-size: .9rem; text-transform: uppercase; letter-spacing: .04em; text-decoration: none;
  box-shadow: 0 14px 34px -14px rgba($orange, .7); &:hover { background: $lpb-vino-light; } &:focus-visible { outline: 3px solid $lime; outline-offset: 3px; } }
.link { align-self: center; color: $ink; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; min-height: 44px; display: inline-flex; align-items: center; }

.resend { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .25rem .5rem; font-size: .92rem; color: rgba($ink, .7);
  button { background: none; border: 0; padding: .5rem .25rem; min-height: 44px; font: inherit; font-weight: 700; color: $orange; text-decoration: underline; cursor: pointer; &:disabled { opacity: .6; } }
  p { flex-basis: 100%; text-align: center; font-size: .85rem; } }

.sign { display: flex; align-items: center; gap: .85rem; background: $ink; color: $paper; border-radius: 18px; padding: .9rem 1rem;
  img { border-radius: 50%; } span { color: $lime; } }

.spinner { width: 2.75rem; height: 2.75rem; border-radius: 50%; border: 3px solid rgba($orange, .2); border-top-color: $orange; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 2.4s; } }
@media (min-width: 760px) { .result { padding-top: 2rem; } .card { padding: 2.5rem; } }
</style>
