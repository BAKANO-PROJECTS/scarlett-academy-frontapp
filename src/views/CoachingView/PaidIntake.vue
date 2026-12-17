<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { coachingService, type PendingIntake } from '@/services/coachingService'
import PaidQuestions from './PaidQuestions.vue'

const pending = ref<PendingIntake | null>(null)
const loading = ref(true)
const error = ref(false)
async function load() {
  error.value = false
  loading.value = true
  try {
    const { data } = await coachingService.mine()
    pending.value = data.data.pendingIntake ?? null
  } catch { error.value = true }
  finally { loading.value = false }
}
onMounted(load)
</script>

<template>
  <section class="paid">
    <div v-if="loading" class="skeleton" role="status" aria-label="Consultando tu compra"></div>
    <div v-else-if="error" role="alert">No pudimos consultar tu compra. <button @click="load">Reintentar</button></div>
    <PaidQuestions v-else-if="pending" :profile="pending" />
    <div v-else>
      <h1>No tienes cuestionarios pendientes.</h1>
      <p>Si acabas de pagar, revisa que hayas iniciado sesión con el correo de tu compra.</p>
      <RouterLink to="/app">Ver mi asesoría</RouterLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
.paid { width: min(700px, 100%); background: $lpb-crema; border-radius: 22px; padding: clamp(16px, 4vw, 36px); color: $lpb-cafe; overflow-wrap: anywhere; }
.skeleton { display: block; background: $lpb-aqua-soft; height: 260px; border-radius: 16px; }
a, button { font-weight: 700; text-decoration: underline; display: inline-block; padding-block: .8rem; }
</style>
