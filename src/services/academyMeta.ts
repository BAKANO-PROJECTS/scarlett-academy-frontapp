import { API_BASE_URL } from '@/config/api'
import type { PlanId } from '@/config/coaching'

const names: Record<string, string> = {
  '/': 'Planes de entrenamiento online',
  '/preventa': 'Planes de entrenamiento online',
  '/rutina': 'Primera rutina de Lett’s',
  '/inicio': 'Scarlett Córdova — Home',
  '/asesorias': 'Asesorías online',
  '/media-kit': '',
}
const production = ['scarlettcordova.com', 'www.scarlettcordova.com'].includes(location.hostname)
const blocked = /[?&](qa|test|debug|preview|token|ctoken|email|code|f|t)=/i
const testVisit = blocked.test(location.search)

function enabled(path: string, query: string) {
  return production && Object.hasOwn(names, path) && !testVisit && !blocked.test(query) &&
    !/^(1|yes)$/i.test(navigator.doNotTrack || '') && !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
}

function cookies() {
  try {
    const result: Record<string, string> = {}
    for (const item of document.cookie.split(';')) {
      const [key, value] = item.trim().split('=')
      if ((key === '_fbp' || key === '_fbc') && value && value.length <= 435 && /^fb\.\d\.\d{13}\.[\w-]+$/.test(value)) {
        result[key.slice(1)] = value
      }
    }
    return result
  } catch { return {} }
}

export function checkoutMeasurement() {
  if (!production) return {}
  return enabled(location.pathname, location.search) ? cookies() : { measurement: false }
}

// El retorno de PayPhone es privado. No cargar el píxel ni reenviar la URL.
export function confirmationMeasurement() {
  if (!production || testVisit || /^(1|yes)$/i.test(navigator.doNotTrack || '') ||
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return { measurement: false }
  return cookies()
}

function pixel(name: string, id: string, data: Record<string, unknown>) {
  try {
    if (typeof fbq !== 'undefined') fbq('track', name, data, { eventID: id })
  } catch { /* El pago funciona aunque el píxel no esté disponible. */ }
}

function signal(path: string, action: 'visit' | 'checkoutPage' | 'select', plan?: PlanId) {
  const id = crypto.randomUUID()
  void fetch(API_BASE_URL + '/pixel/academy', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
    referrerPolicy: 'no-referrer', keepalive: true,
    body: JSON.stringify({ id, path, action, plan, ...cookies() }),
  }).catch(() => {})
  return id
}

// El mismo nombre e identificador llegan al píxel y al servidor en cada acción.
export function visit(path: string, fullPath: string, checkout: boolean) {
  if (!enabled(path, fullPath)) return
  try {
    const id = signal(path, checkout ? 'checkoutPage' : 'visit')
    pixel('PageView', 'PageView_' + id, {})
    if (!checkout && names[path]) pixel('ViewContent', 'ViewContent_' + id, { content_name: names[path] })
  } catch { /* Navegador sin soporte para medición. */ }
}

function product(plan: PlanId, value: number) {
  return { content_ids: [plan], content_type: 'product', currency: 'USD', value }
}

export function selectPlan(plan: PlanId, value: number) {
  if (!enabled(location.pathname, location.search)) return
  try {
    const id = signal(location.pathname, 'select', plan)
    pixel('AddToCart', 'AddToCart_' + id, product(plan, value))
    if (typeof fbq !== 'undefined') fbq('trackCustom', 'PlanSelected_' + plan, product(plan, value))
  } catch { /* La navegación no depende de Meta. */ }
}

export function openCheckout(id: string | undefined, plan: PlanId, value: number) {
  if (id && enabled(location.pathname, location.search)) pixel('InitiateCheckout', id, product(plan, value))
}
