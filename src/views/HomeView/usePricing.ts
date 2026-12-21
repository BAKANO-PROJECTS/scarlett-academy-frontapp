import { computed } from 'vue'
import { PLAN_COPY } from '@/config/coaching'
import { usePresale } from '@/composables/usePresale'

export function useHomePricing() {
  const state = usePresale()
  const { available, status, prices, isPresale } = state
  const first = computed(() => status.value === 'ready'
    ? PLAN_COPY.filter(p => available.value[p.id]).sort((a, b) => prices.value[a.id] - prices.value[b.id])[0]?.id
    : undefined)
  const sale = computed(() => Boolean(first.value && isPresale(first.value)))
  return { ...state, first, sale }
}
