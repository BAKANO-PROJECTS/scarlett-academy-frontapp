/**
 * Precios y estado de la preventa, compartidos por home, /asesorias y /preventa.
 * Los valores iniciales son solo de referencia: el servidor decide lo que se cobra.
 */
import { computed, ref } from 'vue'
import { coachingService } from '@/services/coachingService'
import type { PlanId } from '@/config/coaching'

const prices = ref<Record<PlanId, number>>({ monthly: 37, semester: 246, annual: 297 })
const regular = ref<Record<PlanId, number>>({ monthly: 37, semester: 246, annual: 397 })
const available = ref<Record<PlanId, boolean>>({ monthly: false, semester: false, annual: true })
const presale = ref({ active: true, onlyPresale: true, deadline: '2027-01-11T23:59:59-05:00' })
let loading: Promise<void> | null = null

const MONTHS: Record<PlanId, number> = { monthly: 1, semester: 6, annual: 12 }

export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`
const dateLabel = (d: Date) => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' })

export function usePresale() {
  if (!loading) {
    loading = coachingService.plans().then(({ data }) => {
      const p = data.data.presale
      presale.value = { active: p.active, onlyPresale: Boolean(p.onlyPresale), deadline: p.deadline }
      for (const plan of data.data.plans) {
        prices.value[plan.id] = plan.price
        regular.value[plan.id] = plan.regularPrice
        available.value[plan.id] = plan.available ?? true
      }
    }).catch(() => { loading = null })
  }

  const isPresale = (id: PlanId) => presale.value.active && prices.value[id] < regular.value[id]
  const perMonth = (id: PlanId) => money(Math.round((prices.value[id] / MONTHS[id]) * 100) / 100)
  const deadline = computed(() => new Date(presale.value.deadline))
  const deadlineLabel = computed(() => dateLabel(deadline.value))
  const afterLabel = computed(() => dateLabel(new Date(deadline.value.getTime() + 60_000)))
  /** Ahorro del anual en preventa frente a su precio normal y frente a 12 meses sueltos. */
  const saveVsAnnual = computed(() => regular.value.annual - prices.value.annual)
  const saveVsMonthly = computed(() => regular.value.monthly * 12 - prices.value.annual)
  const presaleOnly = computed(() => presale.value.active && presale.value.onlyPresale)

  return { prices, regular, available, presale, isPresale, perMonth, deadline, deadlineLabel, afterLabel, saveVsAnnual, saveVsMonthly, presaleOnly, money }
}
