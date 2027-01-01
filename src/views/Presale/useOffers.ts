import { selectPlan } from '@/services/academyMeta'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MONTHS, SALE_PLANS, type PlanId } from '@/config/coaching'
import { recordSelection } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'

const details: Record<Exclude<PlanId, 'semester'>, string> = {
  quarterly: 'Te preparo tu rutina y tu guía nutricional. No estás sola en el proceso. Te acompaña mi comunidad privada de mujeres en Telegram y cada mes ajustamos tu rutina según tus avances.',
  annual: 'Te preparo tu rutina y tu guía nutricional. Entrena con mi comunidad en Telegram y accede a todos los videos desde el primer día. Tenemos una videollamada grupal cada mes, 6 sesiones a solas al año y contacto directo conmigo.',
  monthly: 'Te preparo tu rutina y tu guía nutricional. Entrena a tu ritmo con mis videos y comparte tus avances con mi comunidad en Telegram. Cada mes desbloqueas contenido nuevo.',
}

const shortDetails = {
  quarterly: 'Ajustamos tu rutina cada mes.',
  annual: 'Videollamada grupal mensual y 6 sesiones a solas conmigo.',
  monthly: 'Desbloquea contenido mes a mes.',
}

const choices = SALE_PLANS.map(({ id, name, brand }) => ({
  id,
  duration: id === 'monthly' ? '1 mes' : `${MONTHS[id]} meses`,
  benefit: brand,
  name,
  detail: details[id],
  shortDetail: shortDetails[id],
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
