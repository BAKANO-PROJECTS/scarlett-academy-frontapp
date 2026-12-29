import { onMounted, ref, watch, type Ref } from 'vue'
import { API_BASE_URL } from '@/config/api'
import type { PlanId } from '@/config/coaching'
import { LABELS, type Variant } from '@/services/conversionService'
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

type Attribution = { focus: string; channel: string; creative: string }

export function campaignOrigin(query: LocationQuery) {
  if (!eligible()) return
  const source = typeof query.utm_source === 'string' ? query.utm_source.toLowerCase() : ''
  if (!['meta', 'instagram', 'tiktok', 'sk', 'whatsapp', 'email'].includes(source)) return
  const code = typeof query.utm_content === 'string' ? query.utm_content.toUpperCase() : ''
  const creative = source === 'email' && code === 'REGISTRO_PENDIENTE' ? 'registro_pendiente'
    : /^(?:[A-Z]{1,2}[1-9][0-9]?|SC22V)$/.test(code) ? code : 'general'
  return { channel: source, creative }
}

type GuideEvent = 'guideOpened' | 'guideStarted' | 'guideSubmitted'

function send(body: { visitId: string; event: 'view' | 'select' | GuideEvent; plan?: PlanId } & Partial<Attribution>, signal?: AbortSignal) {
  return fetch(endpoint, {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    keepalive: body.event !== 'view', signal,
  })
}

async function assign(attribution?: Attribution): Promise<Variant> {
  try {
    if (!eligible()) return 'control'
    const visitId = registeredVisit() ?? crypto.randomUUID()
    sessionStorage.removeItem(key)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 1200)
    try {
      const response = await send({ visitId, event: 'view', ...attribution }, controller.signal)
      if (!response.ok) return 'control'
      const variant = (await response.json())?.data?.variant
      if (!eligible() || typeof variant !== 'string' || !Object.hasOwn(LABELS, variant)) return 'control'
      sessionStorage.setItem(key, visitId)
      return variant as Variant
    } finally {
      clearTimeout(timer)
    }
  } catch { return 'control' }
}

let pending: Promise<Variant> | undefined
export async function recordGuide(event: GuideEvent) {
  try {
    if (pending) await pending
    const visitId = registeredVisit()
    if (visitId) await send({ visitId, event })
  } catch { /* El envío de la guía es independiente de la medición. */ }
}

export async function recordSelection(plan: PlanId) {
  try {
    if (pending) await pending
    const visitId = registeredVisit()
    if (visitId) await send({ visitId, event: 'select', plan })
  } catch { /* una caída de medición no debe afectar la navegación */ }
}

export function useConversion(presale: Ref<{ active: boolean }>, status: Ref<string>) {
  const route = useRoute()
  const label = ref<string>(LABELS.control)
  let locked = false
  function lockLabel() { locked = true }
  function register() {
    const { enfoque } = route.query
    const attribution = typeof enfoque === 'string' && getAngle(enfoque) ? {
      focus: enfoque, ...campaignOrigin(route.query) ?? { channel: 'directo', creative: 'general' },
    } : undefined
    const request = pending ??= assign(attribution)
    void request.then(variant => {
      if (pending === request) pending = undefined
      if (!locked) label.value = LABELS[variant]
    })
  }
  onMounted(register)
  // Al cambiar de oferta se abre un periodo independiente con el mismo UUID.
  let previous = status.value === 'ready' ? presale.value.active : undefined
  watch([status, () => presale.value.active], ([state, active]) => {
    if (state !== 'ready') return
    if (previous !== undefined && active !== previous) register()
    previous = active
  })
  return { label, lockLabel }
}
