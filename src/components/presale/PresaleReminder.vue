<script lang="ts">
// Solo en memoria, para evitar repetir la solicitud al cambiar de pantalla.
import { reactive } from 'vue'
const pending = reactive(new Set<string>())
const accepted = reactive(new Set<string>())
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
const error = ref('')
watch(email, () => { error.value = '' })

async function request() {
  if (sending.value || saved.value) return
  const submitted = email.value
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitted) || submitted.length > 150) {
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
    accepted.add(submitted)
  } catch {
    if (submitted === email.value) error.value = 'No pudimos guardar tu solicitud. Inténtalo otra vez.'
  } finally {
    pending.delete(submitted)
  }
}
</script>

<template>
  <div id="guia" class="reminder" :class="{ compact: plan }">
    <h3 v-if="!plan">¿Quieres ver cómo entrenar?</h3>
    <p id="reminder-info">
      Recibe la guía de pesas y los precios de Scarlett Academy. Confirma tu correo para recibir 3 mensajes la primera semana,
      <template v-if="presale.active">un aviso de cierre de preventa </template>y luego un correo cada dos semanas. Puedes cancelar al responder o desde el enlace de baja.
      <RouterLink to="/politicas-privacidad" target="_blank">Privacidad</RouterLink>
    </p>
    <div class="controls">
      <input v-if="!plan" id="presale-email" v-model.trim="address" @keydown.enter.prevent="request" type="email" autocomplete="email"
        aria-label="Correo para la guía de pesas" aria-describedby="reminder-info" placeholder="Tu correo electrónico" maxlength="150" />
      <button type="button" aria-describedby="reminder-info" :disabled="sending || saved" @click="request">
        <i :class="saved ? 'fa-solid fa-check' : 'fa-regular fa-envelope'" aria-hidden="true"></i>
        {{ saved ? 'Solicitud recibida' : sending ? 'Guardando…' : 'Quiero la guía por correo' }}
      </button>
    </div>
    <p role="status"><template v-if="saved">Revisa tu bandeja de entrada y confirma la solicitud para recibir la guía.</template></p>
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
.controls { display: flex; flex-wrap: wrap; gap: .65rem; margin: .85rem auto 0; max-width: 33rem; }
input, button { min-height: 46px; border: 1px solid $lpb-muted; border-radius: 2rem; padding: .5rem 1rem; }
input { width: 100%; min-width: 0; flex: 1 1 15rem; font: inherit; font-size: 1rem; color: $lpb-cafe; background: white; }
a { text-decoration: underline; text-underline-offset: .16em; }
input::placeholder { color: $lpb-muted; }
button {
  display: flex; align-items: center; justify-content: center; gap: .6rem;
  flex: 1 0 auto; max-width: 100%; font-weight: 700; color: #215653; border-color: currentColor;
  &:disabled { background: $lpb-aqua-soft; cursor: default; }
  @media (hover: hover) { &:enabled:hover { background: $lpb-aqua-soft; } }
  @media (prefers-reduced-motion: no-preference) { transition: background-color .18s ease-out; }
}
:focus-visible { outline: 3px solid #215653; outline-offset: 3px; }
.compact {
  margin: 0; padding: 0; border: 0; font-size: .82rem;
  .controls { margin: 0; }
  button { flex: none; border: 0; padding-inline: 0; text-decoration: underline; text-underline-offset: .2em; background: transparent; }
}
[role=alert] { color: #8d2828; }
[role=status]:not(:empty), [role=alert] { margin-top: .45rem; }
</style>
