<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { COACHING_START, COACHING_LAUNCH } from '@/config/coaching'

// Apertura del grupo de preventa, en hora continental de Ecuador.
const opens = Date.parse(COACHING_LAUNCH)
const day = 86400000
const now = ref(Date.now())
let timer: number | undefined
function update() { now.value = Date.now() }
onMounted(() => {
  timer = window.setInterval(update, 60000)
  document.addEventListener('visibilitychange', update)
})
onBeforeUnmount(() => {
  window.clearInterval(timer)
  document.removeEventListener('visibilitychange', update)
})
</script>

<template>
  <aside v-if="now < opens + day" class="notice" aria-live="polite" aria-label="Apertura del grupo">
    <p v-if="now < opens - 3 * day">Te avisaremos aquí, en <strong>Mi asesoría</strong>, unos días antes del {{ COACHING_START }} para que seas de las primeras en enterarte de la apertura.</p>
    <p v-else-if="now < opens"><strong>¡Ya casi empezamos!</strong> Tu grupo abre el {{ COACHING_START }}. Vuelve ese día a Mi asesoría para consultar tu plan.</p>
    <p v-else><strong>¡Hoy abrimos!</strong> Revisa el estado de tu plan en Mi asesoría.</p>
  </aside>
</template>

<style scoped lang="scss">
.notice { background: $lpb-aqua-soft; color: $lpb-cafe; padding: 1rem; border-left: 4px solid $lpb-cafe; line-height: 1.6; }
</style>
