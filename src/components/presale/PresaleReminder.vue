<script lang="ts">
// Solo en memoria, para evitar repetir la solicitud al cambiar de pantalla.
import { reactive } from 'vue'
const pending = reactive(new Set<string>())
const accepted = reactive(new Map<string, string | undefined>())
const stopped = reactive(new Set<string>())
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { PlanId } from '@/config/coaching'
import { coachingService } from '@/services/coachingService'
import { useRoute } from 'vue-router'
import { getAngle } from '@/views/Presale/angles'
import { usePresale } from '@/composables/usePresale'

const props = defineProps<{ plan?: PlanId; email?: string }>()
const route = useRoute()
const { presale } = usePresale()
const address = ref('')
const email = computed(() => (props.email ?? address.value).trim().toLowerCase())
const sending = computed(() => pending.has(email.value))
const saved = computed(() => accepted.has(email.value))
const canceled = computed(() => stopped.has(email.value))
const error = ref('')
watch(email, () => {
  error.value = ''
})

async function request(event: Event) {
  if (sending.value || saved.value || canceled.value) return
  const checkbox = event.target as HTMLInputElement
  if (!checkbox.checked) return
  const submitted = email.value
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitted) || submitted.length > 150) {
    checkbox.checked = false
    error.value = 'Escribe un correo válido para recibir los avisos.'
    document.getElementById(props.plan ? 'vip-email' : 'presale-email')?.focus()
    return
  }
  error.value = ''
  pending.add(submitted)
  try {
    const focus = route.query.enfoque
    const { data } = await coachingService.requestReminders(submitted, props.plan,
      typeof focus === 'string' && getAngle(focus) ? focus : undefined)
    if (!data.data.accepted) throw new Error()
    accepted.set(submitted, data.data.withdrawalToken)
  } catch {
    if (submitted === email.value) {
      checkbox.checked = false
      error.value = 'No pudimos guardar tu solicitud. Inténtalo otra vez.'
    }
  } finally {
    pending.delete(submitted)
  }
}

async function cancel() {
  const submitted = email.value
  const token = accepted.get(submitted)
  if (!token || sending.value) return
  pending.add(submitted)
  try {
    await coachingService.stopReminders(token)
    accepted.delete(submitted)
    stopped.add(submitted)
  } catch {
    if (email.value === submitted) error.value = 'No pudimos cancelar los avisos. Prueba de nuevo o usa el enlace de baja de tu correo.'
  } finally {
    pending.delete(submitted)
  }
}
</script>

<template>
  <div id="guia" class="reminder" :class="{ compact: plan }">
    <h3 v-if="!plan">Recibe tu guía de pesas y los precios</h3>
    <input v-if="!plan" id="presale-email" v-model.trim="address" type="email" autocomplete="email"
      aria-label="Correo para la guía de pesas" placeholder="Tu correo electrónico" maxlength="150" />
    <label v-if="!saved && !canceled" class="consent">
      <input :key="email" type="checkbox" :disabled="sending" aria-describedby="reminder-info" @change="request" />
      <span>Quiero recibir por correo la guía de pesas, los precios, las ofertas y el seguimiento de mi registro en Scarlett Academy.</span>
    </label>
    <p v-if="!saved && !canceled" id="reminder-info">
      4 correos la primera semana y luego uno semanal. Si dejas un pago pendiente, podemos adelantar el siguiente correo.<template v-if="presale.active"> También recibirás un aviso de cierre de preventa.</template>
      Se detienen al pagar con este correo, responder o darte de baja.
      <RouterLink to="/politicas-privacidad" target="_blank">Privacidad</RouterLink>
    </p>
    <p role="status">
      <template v-if="sending">Guardando…</template>
      <template v-else-if="saved">Solicitud recibida. Revisa tu correo.</template>
      <template v-else-if="canceled">Se cancelaron los avisos.</template>
    </p>
    <button v-if="saved && accepted.get(email)" type="button" :disabled="sending" @click="cancel">Cancelar avisos</button>
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped lang="scss">
.reminder {
  scroll-margin-top: 1.5rem;
  max-width: 38rem;
  margin: 1.5rem auto 0;
  padding-top: 1.5rem;
  border-top: 1px solid rgba($lpb-cafe, .18);
  font-size: .86rem;
  line-height: 1.5;
  text-wrap: pretty;
}
h3 { margin-bottom: .5rem; font: 550 1.55rem/1.15 $font-display; letter-spacing: -.03em; }
#presale-email {
  min-height: 46px; border: 1px solid $lpb-muted; border-radius: 2rem; padding: .5rem 1rem;
  width: 100%; max-width: 32rem; font: inherit; font-size: 1rem; color: $lpb-cafe; background: white;
}
.consent { display: flex; align-items: flex-start; gap: .65rem; max-width: 32rem; margin: .8rem auto .3rem;
  text-align: left; font-weight: 650; min-height: 44px; cursor: pointer; }
.consent input { width: 20px; height: 20px; flex: none; margin-top: 2px; accent-color: #215653; }
#reminder-info { max-width: 32rem; text-align: left; margin: 0 auto; font-size: .8rem; }
a { text-decoration: underline; text-underline-offset: .16em; }
input::placeholder { color: $lpb-muted; }
button {
  min-height: 44px; text-decoration: underline; font-weight: 700; color: #215653;
  &:disabled { background: $lpb-aqua-soft; cursor: default; }
  @media (hover: hover) { &:enabled:hover { background: $lpb-aqua-soft; } }
  @media (prefers-reduced-motion: no-preference) { transition: background-color .18s ease-out; }
}
:focus-visible { outline: 3px solid #215653; outline-offset: 3px; }
.compact {
  margin: 0; padding: 0; border: 0; font-size: .82rem;
  .consent { margin-top: 0; }
  button { flex: none; border: 0; padding-inline: 0; text-decoration: underline; text-underline-offset: .2em; background: transparent; }
}
[role=alert] { color: #8d2828; }
[role=status]:not(:empty), [role=alert] { margin-top: .45rem; }
</style>
