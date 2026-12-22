import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { PlanId } from '@/config/coaching'
import { recordSelection } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'

const choices: { id: PlanId; duration: string; benefit: string; detail: string }[] = [
  { id: 'monthly', duration: '1 mes', benefit: 'Mes a mes', detail: 'Tu rutina y acceso progresivo al contenido de la academia.' },
  { id: 'quarterly', duration: '3 meses', benefit: 'Para empezar', detail: 'Una rutina a tu medida, ajustes cada mes y comunidad de alumnas.' },
  { id: 'semester', duration: '6 meses', benefit: 'Recomendado', detail: 'Todo el contenido desde el primer día y una reunión grupal conmigo cada mes.' },
  { id: 'annual', duration: '12 meses', benefit: 'Anual VIP', detail: 'Todo lo del semestral y una reunión individual conmigo cada dos meses.' },
]

export function useOffers() {
  const route = useRoute()
  const { presale, status, reload, prices, regular, available, isPresale, money, perMonth, deadlineLabel, afterLabel, deadline } = usePresale()
  const plans = computed(() => choices.filter(p => available.value[p.id]))
  const sale = computed(() => plans.value.some(p => isPresale(p.id)))
  const year = computed(() => deadline.value.toLocaleDateString('es-EC', { year: 'numeric', timeZone: 'America/Guayaquil' }))
  const tags = computed(() => Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
    /^(utm_(source|medium|campaign|term|content|id)|fbclid)$/.test(k) && typeof v === 'string')))
  function checkout(id: PlanId) {
    return { name: 'coaching', query: { ...tags.value, comprar: id } }
  }
  function track(id: PlanId) {
    void recordSelection(id)
    if (typeof fbq === 'undefined') return
    fbq('trackCustom', 'PlanSelected_' + id, { content_ids: [id], value: prices.value[id], currency: 'USD' })
  }
  return { presale, status, reload, prices, regular, plans, sale, checkout, track, isPresale, money, perMonth, deadlineLabel, afterLabel, year }
}
