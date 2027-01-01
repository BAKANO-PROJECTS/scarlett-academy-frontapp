import { selectPlan } from '@/services/academyMeta'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MONTHS, SALE_PLANS, type PlanId } from '@/config/coaching'
import { recordSelection } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'

const details: Record<Exclude<PlanId, 'semester'>, string> = {
  quarterly: 'Ajustamos tu rutina cada mes según tus avances.',
  annual: 'Videollamada grupal mensual, una individual cada 2 meses y contacto directo con Scarlett. Todo el contenido desde el día 1.',
  monthly: 'Videos guiados con series, repeticiones y descansos. Desbloquea contenido mes a mes.',
}

const choices = SALE_PLANS.map(({ id, name, brand }) => ({
  id,
  duration: id === 'monthly' ? '1 mes' : `${MONTHS[id]} meses`,
  benefit: brand,
  name,
  detail: details[id],
}))

export function useOffers() {
  const route = useRoute()
  const { presale, status, reload, prices, regular, available, bonusDays, isPresale, money, perMonth, deadlineLabel, afterLabel, deadline, launched, startLabel } = usePresale()
  const plans = computed(() => choices.filter(p => available.value[p.id]))
  const sale = computed(() => plans.value.some(p => isPresale(p.id)))
  const year = computed(() => deadline.value.toLocaleDateString('es-EC', { year: 'numeric', timeZone: 'America/Guayaquil' }))
  const tags = computed(() => Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
    /^(utm_(source|medium|campaign|term|content|id)|fbclid|enfoque)$/.test(k) && typeof v === 'string')))
  function checkout(id: PlanId) {
    return { name: 'coaching', query: { ...tags.value, comprar: id } }
  }
  function track(id: PlanId) {
    void recordSelection(id)
    selectPlan(id, prices.value[id])
  }
  return { presale, status, reload, prices, regular, bonusDays, plans, sale, tags, checkout, track, isPresale, money, perMonth, deadlineLabel, afterLabel, year, launched, startLabel }
}
