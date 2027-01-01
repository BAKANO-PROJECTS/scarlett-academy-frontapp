/**
 * Precios y estado de la preventa, compartidos por home, /asesorias y /preventa.
 * Los valores iniciales son solo de referencia: el servidor decide lo que se cobra.
 */
import { computed, onScopeDispose, ref } from 'vue'
import { coachingService } from '@/services/coachingService'
import { COACHING_LAUNCH, COACHING_START, MONTHS, type PlanId } from '@/config/coaching'

const prices = ref<Record<PlanId, number>>({ monthly: 37, quarterly: 97, semester: 177, annual: 297 })
const regular = ref<Record<PlanId, number>>({ monthly: 37, quarterly: 111, semester: 246, annual: 397 })
const bonusDays = ref<Record<PlanId, number>>({ monthly: 0, quarterly: 0, semester: 0, annual: 0 })
const available = ref<Record<PlanId, boolean>>({ monthly: false, quarterly: false, semester: false, annual: false })
const presale = ref({ active: false, onlyPresale: false, deadline: '2027-01-11T23:59:59.999-05:00' })
const status = ref<'loading' | 'ready' | 'error'>('loading')
let pending: Promise<void> | undefined
let checkedAt = 0

// Una misma consulta para todas las secciones, también en pestañas abiertas al cierre.
let subscribers = 0
let refreshTimer: number | undefined
const launchTime = Date.parse(COACHING_LAUNCH)
const launched = ref(Date.now() >= launchTime)
const startLabel = computed(() => launched.value ? 'hoy' : 'el ' + COACHING_START)
function crossedDeadline() {
  const end = Date.parse(presale.value.deadline)
  return presale.value.active && checkedAt < end && end <= Date.now()
}
function scheduleRefresh() {
  window.clearTimeout(refreshTimer)
  launched.value = Date.now() >= launchTime
  if (!subscribers || !presale.value.active || status.value !== 'ready') return
  const remaining = Date.parse(presale.value.deadline) - Date.now()
  const untilLaunch = launchTime - Date.now()
  if (untilLaunch > 0 && untilLaunch < remaining && untilLaunch <= 2_000_000_000) {
    refreshTimer = window.setTimeout(scheduleRefresh, untilLaunch + 1)
    return
  }
  // Si el reloj local está adelantado, el servidor sigue decidiendo cuándo termina.
  const delay = remaining > 0 ? Math.min(remaining + 1, 2_000_000_000) : 60_000
  refreshTimer = window.setTimeout(() => loadPrices(), delay)
}
function resume() {
  if (document.hidden) return
  launched.value = Date.now() >= launchTime
  if (crossedDeadline() || status.value === 'error') loadPrices()
  else if (Date.now() - checkedAt > 60_000) loadPrices(true)
}

export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`
const dateLabel = (d: Date) => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' })

function loadPrices(background = false) {
  if (pending) return pending
  if (!background) status.value = 'loading'
  pending = coachingService.plans().then(({ data }) => {
    const { presale: p, plans } = data.data
    if (!Number.isFinite(Date.parse(p.deadline)) || typeof p.active !== 'boolean' ||
        !Object.keys(MONTHS).every(id => plans.some(plan => plan.id === id)) ||
        !plans.every(plan => MONTHS[plan.id] === plan.months && typeof plan.available === 'boolean' && Number.isFinite(plan.price) && plan.price > 0 &&
          Number.isFinite(plan.regularPrice) && plan.regularPrice > 0)) {
      throw new Error('Oferta incompleta')
    }
    presale.value = { active: p.active, onlyPresale: Boolean(p.onlyPresale), deadline: p.deadline }
    for (const plan of plans) {
      bonusDays.value[plan.id] = plan.bonusDays ?? 0
      prices.value[plan.id] = plan.price
      regular.value[plan.id] = plan.regularPrice
      available.value[plan.id] = plan.available === true
    }
    checkedAt = Date.now()
    status.value = 'ready'
  }).catch(() => { status.value = 'error' }).finally(() => { pending = undefined; scheduleRefresh() })
  return pending
}

export function usePresale() {
  const reload = () => loadPrices()
  const recheck = () => loadPrices(true)
  if (++subscribers === 1) {
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('pageshow', resume)
    scheduleRefresh()
  }
  onScopeDispose(() => {
    if (--subscribers) return
    window.clearTimeout(refreshTimer)
    document.removeEventListener('visibilitychange', resume)
    window.removeEventListener('pageshow', resume)
  })
  if (status.value !== 'ready' || crossedDeadline() || Date.now() - checkedAt > 60_000) reload()

  const isPresale = (id: PlanId) => presale.value.active && (prices.value[id] < regular.value[id] || bonusDays.value[id] > 0)
  const perMonth = (id: PlanId) => money(Math.round((prices.value[id] / MONTHS[id]) * 100) / 100)
  const deadline = computed(() => new Date(presale.value.deadline))
  const deadlineLabel = computed(() => dateLabel(deadline.value))
  const afterLabel = computed(() => dateLabel(new Date(deadline.value.getTime() + 60_000)))
  /** Ahorro del anual en preventa frente a su precio normal y frente a 12 meses sueltos. */
  const saveVsAnnual = computed(() => regular.value.annual - prices.value.annual)
  const saveVsMonthly = computed(() => regular.value.monthly * 12 - prices.value.annual)
  const presaleOnly = computed(() => presale.value.active && presale.value.onlyPresale)

  return { status, reload, recheck, prices, regular, available, bonusDays, presale, isPresale, perMonth, deadline, deadlineLabel, afterLabel, saveVsAnnual, saveVsMonthly, presaleOnly, money, launched, startLabel }
}
