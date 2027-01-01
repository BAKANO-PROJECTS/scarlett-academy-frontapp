<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { isPlanId } from '@/config/coaching'
import { usePresale } from '@/composables/usePresale'
import PlanChoices from '@/views/Presale/PlanChoices.vue'
import PlanCheckout from './PlanCheckout.vue'

const OriginalFlow = defineAsyncComponent(() => import('./index.vue'))
const route = useRoute()
const { presale, status } = usePresale()
const plan = computed(() => isPlanId(route.query.comprar) ? route.query.comprar : null)
// Los enlaces personales y los formularios ya enviados conservan su flujo de pago.
const returning = computed(() => {
  if (route.query.f && route.query.t) return true
  if (route.query.empezar) return status.value === 'ready' && !presale.value.active
  if (route.query.comprar || route.query.planes) return false
  try { return Boolean(JSON.parse(localStorage.getItem('coaching-intake-saved') || 'null')?.intakeId) }
  catch { return false }
})
</script>

<template>
  <div>
    <PlanCheckout v-if="plan" :key="plan" :plan="plan" />
    <OriginalFlow v-else-if="returning" />
    <div v-else class="selector">
      <h1 class="visually-hidden">Planes de entrenamiento de Lett’s by Scarlett Córdova</h1>
      <PlanChoices />
    </div>
  </div>
</template>

<style scoped lang="scss">
.selector { padding-top: var(--header-h); background: $lpb-crema; color: $lpb-cafe; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
