import { computed, inject, nextTick, provide, ref, watch } from 'vue'
import type { InjectionKey } from 'vue'
import { gsap } from 'gsap'
import { isMobile, off } from './content'
import { AGENDADA_URL, BOOKING_URL, BORRADOR_URL, OFFERS_URL, PRECAL_URL, STEPS } from './offerConfig'
import { createOfferQuote } from './useOfferQuote'
import type { OfferQuote } from './useOfferQuote'
import type { MediaKitState } from './useMediaKitData'

// Formulario por pasos del cotizador: hoja en celular, precalificación en vivo, borrador, envío y calendario.
export function createOfferForm(q: OfferQuote) {
  const { qty, months, totalPieces, pick, labelOf } = q
  const step = ref(0)
  const offerState = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
  const offerError = ref('')
  const formEl = ref<HTMLFormElement>()
  const pkgError = ref('')
  const sentBrand = ref('')
  const sentEmail = ref('')
  const sentName = ref('')
  const sentPhone = ref('')

  // Celular: el formulario se abre como hoja a pantalla completa con las cifras arriba y los botones abajo
  const sheet = ref(false)
  function openSheet() {
    // Un transform en un ancestro convierte position: fixed en relativo a él; se limpia para que la hoja tape la pantalla
    const reveals = document.querySelectorAll('#colaborar .mk-reveal')
    gsap.killTweensOf(reveals)
    gsap.set(reveals, { opacity: 1, clearProps: 'transform' })
    sheet.value = true
    document.documentElement.style.overflow = 'hidden'
    nextTick(() => document.querySelector<HTMLElement>('.sheet-top__close')?.focus())
  }
  function closeSheet() {
    sheet.value = false
    document.documentElement.style.overflow = ''
  }
  // Cada paso empieza arriba: si no, el siguiente aparece a media altura y hay que subir a buscarlo
  watch(step, () => {
    if (sheet.value) formEl.value?.scrollTo({ top: 0 })
    else if (isMobile()) return
    else {
      const top = formEl.value?.getBoundingClientRect().top ?? 0
      if (top < 0) formEl.value?.scrollIntoView({ block: 'start' })
    }
  })

  // Calendario: el widget de LeadConnector avisa a esta página cuando la marca agenda y cuánto mide
  const booked = ref(false)
  const bookH = ref(0)
  const bookSrc = computed(() => {
    const [first = '', ...last] = sentName.value.trim().split(/\s+/)
    const p = new URLSearchParams({ first_name: first, last_name: last.join(' '), email: sentEmail.value, phone: sentPhone.value })
    return `${BOOKING_URL}?${p}`
  })
  function onWidgetMessage(e: MessageEvent) {
    if (!/^https:\/\/([a-z0-9-]+\.)*(leadconnectorhq|msgsndr)\.com$/.test(e.origin) || !Array.isArray(e.data)) return
    if (e.data[0] === 'highlevel.setHeight' && typeof e.data[1]?.height === 'number') bookH.value = Math.min(1400, Math.max(560, e.data[1].height))
    if (e.data[0] === 'msgsndr-booking-complete' && !booked.value) {
      booked.value = true
      if (q.finalQuote.value.numero) navigator.sendBeacon(AGENDADA_URL, JSON.stringify({ numero: q.finalQuote.value.numero }))
      nextTick(() => document.querySelector('.booked')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    }
  }
  function printQuote() { window.print() }

  // :user-invalid ya pinta el error; esto mantiene aria-invalid igual para lectores de pantalla
  // Calificación en vivo: el servidor de Alberto aplica la misma regla que al enviar, con lo que la marca va eligiendo y escribiendo.
  // La marca solo ve si ya puede agendar o una pista para lograrlo; nunca su nivel.
  const precal = ref<{ agendar: boolean; pistas: string[] } | null>(null)
  let precalTimer = 0
  let precalAbort: AbortController | null = null
  function schedulePrecal() {
    clearTimeout(precalTimer)
    precalTimer = window.setTimeout(runPrecal, 600)
  }
  async function runPrecal() {
    if (!totalPieces.value || step.value < 1 || offerState.value === 'done') return
    const f = formEl.value ? (Object.fromEntries(new FormData(formEl.value)) as Record<string, string>) : {}
    const body = {
      piezas: { ...qty },
      meses: months.value,
      decide: pick.value.decide ?? '',
      cuando: pick.value.cuando ?? '',
      mensaje: f.mensaje ?? '',
      marca: f.marca ?? '',
      sitio: f.sitio ?? '',
      correo: f.correo ?? '',
    }
    precalAbort?.abort()
    precalAbort = new AbortController()
    try {
      const res = await fetch(PRECAL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: precalAbort.signal })
      const r = await res.json()
      if (res.ok && r.ok) precal.value = { agendar: !!r.agendar, pistas: Array.isArray(r.pistas) ? r.pistas.slice(0, 2) : [] }
    } catch { /* sin conexión o abortada: se mantiene el último estado */ }
  }
  watch([() => ({ ...qty }), months, () => pick.value.decide, () => pick.value.cuando, step], schedulePrecal, { deep: true })
  function onFormInput(e: Event) {
    syncInvalid(e)
    if ((e.target as HTMLElement).matches?.('input[type=text], input:not([type]), input[type=email], input[type=url], input[type=tel], textarea')) { schedulePrecal(); scheduleDraft() }
  }

  // Seguimiento: desde que la marca escribe su nombre, el servidor guarda lo que lleva. Si no termina, Alberto la retoma.
  const draftToken = crypto.randomUUID()
  let draftTimer = 0
  function scheduleDraft() {
    clearTimeout(draftTimer)
    draftTimer = window.setTimeout(saveDraft, 1500)
  }
  function saveDraft() {
    if (!formEl.value || offerState.value === 'done' || offerState.value === 'sending') return
    const f = Object.fromEntries(new FormData(formEl.value)) as Record<string, string>
    if (!f.nombre?.trim() || f.empresa_web) return
    // text/plain vía sendBeacon: sin preflight y llega aunque la marca cierre la pestaña
    navigator.sendBeacon(BORRADOR_URL, JSON.stringify({
      token: draftToken, marca: f.marca, nombre: f.nombre, cargo: f.cargo, correo: f.correo, whatsapp: f.whatsapp, sitio: f.sitio,
      mensaje: f.mensaje, decide: pick.value.decide, cuando: pick.value.cuando,
      objetivo: labelOf('objetivo'), paso: STEPS[step.value], piezas: { ...qty }, meses: months.value,
    }))
  }
  watch([() => ({ ...qty }), months, () => ({ ...pick.value }), step], scheduleDraft, { deep: true })

  function syncInvalid(e: Event) {
    const el = e.target as HTMLInputElement
    if (!el.matches?.('input, textarea')) return
    el.setAttribute('aria-invalid', String(el.matches(':user-invalid') || e.type === 'invalid'))
  }

  function stepValid() {
    const box = formEl.value?.querySelector<HTMLElement>(`[data-step="${step.value}"]`)
    return [...(box?.querySelectorAll<HTMLInputElement>('input, textarea') ?? [])].every((el) => el.reportValidity())
  }
  function next() {
    if (step.value === 1 && !totalPieces.value) { pkgError.value = 'Agrega al menos una pieza a tu paquete.'; return }
    pkgError.value = ''
    if (stepValid()) step.value = Math.min(STEPS.length - 1, step.value + 1)
  }
  function back() { step.value = Math.max(0, step.value - 1) }
  // En los pasos de una sola pregunta, elegir ya es avanzar
  function choose(name: string) {
    if (name !== 'objetivo') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) next()
    else setTimeout(next, 280)
  }

  async function sendOffer(e: SubmitEvent) {
    const form = e.target as HTMLFormElement
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>
    const { objetivo, meses: _meses, ...rest } = fields
    // El objetivo no está en el contrato de Alberto: va al inicio del mensaje
    const offs = q.discounts.value.map((d) => `${d.title} −${off(d.pct)}`).join(', ')
    const quote = `Cotización web: ${q.quoteLines.value.map((l) => l.text).join(', ')}${months.value > 1 ? ` (${months.value} meses)` : ''}${offs ? `; ${offs}` : ''}`
    rest.mensaje = [`Objetivo: ${labelOf('objetivo') ?? objetivo}`, quote, rest.mensaje].filter(Boolean).join('\n')
    rest.tipo = q.derivedTipo.value
    sentBrand.value = rest.marca ?? ''
    sentEmail.value = rest.correo ?? ''
    sentName.value = rest.nombre ?? ''
    sentPhone.value = rest.whatsapp ?? ''
    rest.token = draftToken
    offerState.value = 'sending'
    offerError.value = ''
    try {
      const cotizacion = { piezas: { ...qty }, meses: months.value }
      const res = await fetch(OFFERS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...rest, cotizacion }) })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || !body.ok) throw new Error(body.error || 'No pudimos enviar tu propuesta. Intenta de nuevo en un momento.')
      q.serverQuote.value = body.cotizacion ?? null
      q.canBook.value = body.agendar === true
      offerState.value = 'done'
      closeSheet()
      // El formulario desaparece y en su lugar queda la cotización: se muestra desde su inicio, sin saltos
      await nextTick()
      document.querySelector('.final')?.scrollIntoView({ block: 'start' })
    } catch (err) {
      offerState.value = 'error'
      offerError.value = err instanceof TypeError ? 'No hay conexión. Revisa tu internet e intenta de nuevo.' : (err as Error).message
    }
  }

  return {
    step, offerState, offerError, formEl, pkgError, sentBrand, sentEmail, sheet, openSheet, closeSheet,
    booked, bookH, bookSrc, onWidgetMessage, printQuote, precal, onFormInput, syncInvalid, next, back, choose, sendOffer,
  }
}

/** Cotizador completo (cifras + formulario), compartido por la vista y las piezas de la sección "Colaborar". */
function createOffer(mk: MediaKitState) {
  const quote = createOfferQuote(mk)
  return { ...quote, ...createOfferForm(quote) }
}
export type OfferState = ReturnType<typeof createOffer>
const KEY: InjectionKey<OfferState> = Symbol('mediaKitOffer')

export function provideOffer(mk: MediaKitState) {
  const state = createOffer(mk)
  provide(KEY, state)
  return state
}
export const useOffer = () => inject(KEY)!
