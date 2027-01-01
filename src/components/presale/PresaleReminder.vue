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
import { recordGuide } from '@/composables/useConversion'

const props = defineProps<{ plan?: PlanId; email?: string; placement?: 'hero' | 'sample' }>()
const route = useRoute()
const section = props.placement === 'sample' ? 'guia-plan' : 'guia'
const inputId = props.placement === 'sample' ? 'presale-email-plan' : 'presale-email'
const address = ref('')
const email = computed(() => (props.email ?? address.value).trim().toLowerCase())
const sending = computed(() => pending.has(email.value))
const saved = computed(() => accepted.has(email.value))
const canceled = computed(() => stopped.has(email.value))
const error = ref('')
watch(email, () => {
  error.value = ''
})

async function request() {
  if (sending.value || saved.value || canceled.value) return
  const submitted = email.value
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitted) || submitted.length > 150) {
    error.value = 'Escribe un correo válido.'
    document.getElementById(props.plan ? 'vip-email' : inputId)?.focus()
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
    void recordGuide('guideSubmitted')
  } catch {
    if (submitted === email.value) {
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
  <component :is="plan ? 'div' : 'form'" :id="section" class="reminder"
    :class="{ 'on-cover': placement === 'hero', compact: plan }" @submit.prevent="request">
    <div v-if="!saved && !canceled" class="fields">
      <input v-if="!plan" :id="inputId" v-model.trim="address" type="email" autocomplete="email"
        aria-label="Tu correo electrónico" placeholder="Tu correo electrónico" maxlength="150"
        :disabled="sending" required @focus.once="recordGuide('guideOpened')" @input.once="recordGuide('guideStarted')" />
      <button class="send" :type="plan ? 'button' : 'submit'" :disabled="sending"
        :aria-describedby="section + '-info'" @click="plan && request()">
        {{ sending ? 'Enviando…' : 'Recibir correos de Scarlett' }}
      </button>
    </div>
    <p v-if="!saved && !canceled" :id="section + '-info'" class="info">
      Puedes darte de baja cuando quieras. <RouterLink to="/politicas-privacidad" target="_blank">Privacidad</RouterLink>
    </p>
    <p role="status">
      <template v-if="sending">Guardando…</template>
      <template v-else-if="saved">Solicitud recibida. Revisa tu correo.</template>
      <template v-else-if="canceled">Se cancelaron los avisos.</template>
    </p>
    <button v-if="saved && accepted.get(email)" type="button" :disabled="sending" @click="cancel">Cancelar avisos</button>
    <p v-if="error" class="letts-change" role="alert">{{ error }}</p>
  </component>
</template>

<style scoped lang="scss">
.reminder {
  scroll-margin-top: 1.5rem;
  max-width: 38rem;
  margin: 1rem auto 0;
  font-size: .86rem;
  line-height: 1.5;
  text-wrap: pretty;
}
.fields { display: flex; flex-wrap: wrap; gap: .5rem; }
input {
  min-height: 46px; border: 1px solid $lpb-muted; border-radius: 2rem; padding: .5rem 1rem;
  flex: 1 1 13rem; width: 100%; min-width: 0; font: inherit; font-size: 1rem; color: $lpb-cafe; background: white;
}
.info { text-align: center; margin: .45rem auto 0; font-size: .8rem; }
a { text-decoration: underline; text-underline-offset: .16em; }
input::placeholder { color: $lpb-muted; }
button {
  min-height: 44px; text-decoration: underline; font-weight: 700; color: $letts-canela;
  &:disabled { background: $lpb-aqua-soft; cursor: default; }
  @media (hover: hover) { &:enabled:hover { background: $lpb-aqua-soft; } }
  @media (prefers-reduced-motion: no-preference) { transition: background-color .18s ease-out; }
}
:focus-visible { outline: 3px solid $letts-canela; outline-offset: 3px; }
.send {
  flex: 1 1 13rem; min-height: 46px; border: 1px solid currentColor; border-radius: 2rem;
  background: transparent; text-decoration: none; padding: .65rem 1rem; font-size: .9rem;
}
.on-cover {
  .send, button { color: $letts-piel; }
  .send:enabled:hover, button:enabled:hover { color: $letts-cacao; background: $letts-piel; }
  .send:disabled { color: $letts-cacao; }
  .info { color: $letts-piel; }
  :focus-visible { outline-color: $letts-piel; }
  [role=alert] { color: #ffd9d9; }
}
.compact {
  margin: 0; padding: 0; border: 0; font-size: .82rem;
  button { background: transparent; }
}
[role=alert] { color: #8d2828; }
[role=status]:not(:empty), [role=alert] { margin-top: .45rem; }
</style>
