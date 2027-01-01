import { selectPlan } from '@/services/academyMeta'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MONTHS, PLAN_COPY, type PlanId } from '@/config/coaching'
import { recordSelection } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'

const details: Record<PlanId, string> = {
  quarterly: 'Tu rutina personalizada, ajustes cada mes y comunidad de alumnas.',
  annual: 'Seis sesiones individuales con Scarlett, contacto directo y todo el contenido desde el primer día.',
  semester: 'Acceso a todo el contenido y una reunión grupal con Scarlett cada mes.',
  monthly: 'Tu rutina guiada, comunidad de alumnas y acceso gradual al contenido.',
}

const choices = PLAN_COPY.map(({ id, name }) => ({
  id,
  duration: id === 'monthly' ? '1 mes' : `${MONTHS[id]} meses`,
  benefit: name,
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
