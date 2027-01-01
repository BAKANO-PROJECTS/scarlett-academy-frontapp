import { onMounted, ref, watch, type Ref } from 'vue'
import { API_BASE_URL } from '@/config/api'
import type { PlanId } from '@/config/coaching'
import { LABELS, type Variant, type OfferLayout } from '@/services/conversionService'
import { useRoute, type LocationQuery } from 'vue-router'
import { getAngle } from '@/views/Presale/angles'

const key = 'sk-conversion-visit'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const endpoint = API_BASE_URL + '/coaching/conversion'
let qaSession = false

function eligible() {
  if (!['https://scarlettcordova.com', 'https://www.scarlettcordova.com'].includes(location.origin)) return false
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (/[?&](qa|test|preview|debug)(=|&|$)/i.test(location.search)) qaSession = true
  return !qaSession && !nav.webdriver && !nav.globalPrivacyControl && !/^(1|yes)$/i.test(nav.doNotTrack || '') &&
    !/bot|crawler|spider|headless|lighthouse|pagespeed|facebookexternalhit|prerender|playwright/i.test(nav.userAgent)
}

// Solo se persiste el UUID cuando el servidor confirma la visita. El pago nunca espera a esta consulta.
export function registeredVisit(): string | undefined {
  try {
    if (!eligible()) return
    const id = sessionStorage.getItem(key)
    if (id && uuid.test(id)) return id
  } catch { /* almacenamiento deshabilitado */ }
}

type Attribution = { focus: string; channel: string; creative: string; experiment?: 'monthly-offer' }
type Assignment = { variant: Variant; layout?: OfferLayout }
const fallback: Assignment = { variant: 'control' }
const monthlyAds = ['SC13', 'SC16', 'SC20', 'SC22V', 'SC23', 'SC24']

export function campaignOrigin(query: LocationQuery) {
  if (!eligible()) return
  const source = typeof query.utm_source === 'string' ? query.utm_source.toLowerCase() : ''
  if (!['meta', 'instagram', 'tiktok', 'sk', 'whatsapp', 'email'].includes(source)) return
  const code = typeof query.utm_content === 'string' ? query.utm_content.toUpperCase() : ''
  const creative = source === 'email' && code === 'REGISTRO_PENDIENTE' ? 'registro_pendiente'
    : /^(?:[A-Z]{1,2}[1-9][0-9]?|SC22V)$/.test(code) ? code : 'general'
  return { channel: source, creative }
}

function send(body: { visitId: string; event: 'view' | 'select'; plan?: PlanId } & Partial<Attribution>, signal?: AbortSignal) {
  return fetch(endpoint, {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    keepalive: body.event !== 'view', signal,
  })
}

async function assign(attribution?: Attribution): Promise<Assignment> {
  try {
    if (!eligible()) return fallback
    const visitId = registeredVisit() ?? crypto.randomUUID()
    sessionStorage.removeItem(key)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 1200)
    try {
      const response = await send({ visitId, event: 'view', ...attribution }, controller.signal)
      if (!response.ok) return fallback
      const { variant, layout } = (await response.json())?.data ?? {}
      if (!eligible() || typeof variant !== 'string' || !Object.hasOwn(LABELS, variant)) return fallback
      sessionStorage.setItem(key, visitId)
      return { variant: variant as Variant, layout: layout === 'sample' || layout === 'offer' ? layout : undefined }
    } finally {
      clearTimeout(timer)
    }
  } catch { return fallback }
}

let pending: Promise<Assignment> | undefined
export function registerRoutineVisit(query: LocationQuery) {
  const attribution = typeof query.enfoque === 'string' && getAngle(query.enfoque) ? {
    focus: query.enfoque, ...campaignOrigin(query) ?? { channel: 'directo', creative: 'general' },
  } : undefined
  const request = pending = assign(attribution)
  void request.then(() => { if (pending === request) pending = undefined })
}

export async function recordSelection(plan: PlanId) {
  try {
    if (pending) await pending
    const visitId = registeredVisit()
    if (visitId) await send({ visitId, event: 'select', plan })
  } catch { /* una caída de medición no debe afectar la navegación */ }
}

export function useConversion(presale: Ref<{ active: boolean }>, status: Ref<string>, monthlyOffer: Ref<boolean>) {
  const route = useRoute()
  const label = ref<string>(LABELS.control)
  const layout = ref<OfferLayout>()
  let locked = false
  function lockLabel() { locked = true }
  function register() {
    const { enfoque } = route.query
    const attribution: Attribution | undefined = typeof enfoque === 'string' && getAngle(enfoque) ? {
      focus: enfoque, ...campaignOrigin(route.query) ?? { channel: 'directo', creative: 'general' },
    } : undefined
    if (attribution?.channel === 'meta' && monthlyAds.includes(attribution.creative) &&
        route.query.plan === 'monthly' && presale.value.active && monthlyOffer.value &&
        ['#plan', '#oferta'].includes(route.hash)) attribution.experiment = 'monthly-offer'
    const request = pending ??= assign(attribution)
    void request.then(({ variant, layout: assigned }) => {
      if (pending === request) pending = undefined
      if (!locked) label.value = LABELS[variant]
      layout.value = attribution?.experiment && monthlyOffer.value ? assigned : undefined
    })
  }
  const waitForPrice = route.query.utm_source === 'meta' && status.value !== 'ready'
  onMounted(() => { if (!waitForPrice) register() })
  // Al cambiar de oferta se abre un periodo independiente con el mismo UUID.
  let previous = status.value === 'ready' ? presale.value.active : undefined
  watch([status, () => presale.value.active], ([state, active]) => {
    if (state !== 'ready') return
    if (previous === undefined ? waitForPrice : active !== previous) register()
    previous = active
  })
  return { label, lockLabel, layout }
}
