<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { usePresale } from '@/composables/usePresale'
import AnnualCheckout from './AnnualCheckout.vue'

const OriginalFlow = defineAsyncComponent(() => import('./index.vue'))
const route = useRoute()
const { status, available, presaleOnly } = usePresale()
// Conserva los enlaces de seguimiento y las solicitudes que ya tenían cuestionario.
const returning = computed(() => {
  if (route.query.f && route.query.t) return true
  if (route.query.comprar === 'annual') return false
  try { return Boolean(JSON.parse(localStorage.getItem('coaching-intake-saved') || 'null')?.intakeId) }
  catch { return false }
})
const direct = computed(() => !returning.value && (route.query.comprar === 'annual' ||
  status.value !== 'ready' || (presaleOnly.value && available.value.annual)))
</script>

<template>
  <div>
    <AnnualCheckout v-if="direct" />
    <OriginalFlow v-else />
  </div>
</template>
