import { selectPlan } from '@/services/academyMeta'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MONTHS, PLAN_COPY, type PlanId } from '@/config/coaching'
import { recordSelection } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'

const details: Record<PlanId, string> = {
  quarterly: 'Rutina personalizada, ajustes mensuales y comunidad.',
  annual: '6 sesiones individuales con Scarlett, contacto directo y acceso completo.',
  semester: 'Acceso completo y una reunión grupal con Scarlett al mes.',
  monthly: 'Rutina guiada, comunidad y contenido mes a mes.',
}

const choices = PLAN_COPY.map(({ id, name, brand }) => ({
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
  return { presale, status, reload, prices, regular, bonusDays, plans, sale, checkout, track, isPresale, money, perMonth, deadlineLabel, afterLabel, year, launched, startLabel }
}
