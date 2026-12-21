import { onMounted, ref, watch, type Ref } from 'vue'
import { API_BASE_URL } from '@/config/api'
import type { PlanId } from '@/config/coaching'
import { LABELS, type Variant } from '@/services/conversionService'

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

function send(body: { visitId: string; event: 'view' | 'select'; plan?: PlanId }, signal?: AbortSignal) {
  return fetch(endpoint, {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    keepalive: body.event === 'select', signal,
  })
}

async function assign(): Promise<Variant> {
  try {
    if (!eligible()) return 'control'
    const visitId = registeredVisit() ?? crypto.randomUUID()
    sessionStorage.removeItem(key)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 1200)
    try {
      const response = await send({ visitId, event: 'view' }, controller.signal)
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
export async function recordSelection(plan: PlanId) {
  try {
    if (pending) await pending
    const visitId = registeredVisit()
    if (visitId) await send({ visitId, event: 'select', plan })
  } catch { /* una caída de medición no debe afectar la navegación */ }
}

export function useConversion(presale: Ref<{ active: boolean }>, status: Ref<string>) {
  const label = ref<string>(LABELS.control)
  let locked = false
  function lockLabel() { locked = true }
  function register() {
    const request = pending ??= assign()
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
