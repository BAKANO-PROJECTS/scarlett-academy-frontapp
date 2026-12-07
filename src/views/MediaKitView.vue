<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { API_BASE_URL } from '@/config/api'
import { INSTAGRAM_URL, TIKTOK_URL } from '@/config/site'
import { useCloudinary } from '@/composables/useCloudinary'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

type Breakdown = { key: string; value: number }[]
interface MediaKitData {
  live: true
  updatedAt: string
  profile: { username: string; followers: number; posts: number }
  engagementRate: number | null
  avg: { likes: number; comments: number } | null
  account28d: { reach: number | null; views: number | null; accountsEngaged: number | null; interactions: number | null }
  audience: { gender: Breakdown; age: Breakdown; country: Breakdown; city: Breakdown } | null
  recent: { id: string; permalink: string; image: string; likes: number; comments: number }[]
  featured: Record<string, { likes: number | null; comments: number | null; views: number | null; reach: number | null; saves: number | null; shares: number | null }>
  purchaseIntent?: { analyzed: number; intent: number; pct: number; byReel: Record<string, number>; examples: { text: string; code: string }[] } | null
}

/** Mismo orden que FEATURED_REELS en el backend. likes/comments: cifras públicas al 06/12/2026, se reemplazan por las de la API. */
const REELS = [
  { code: 'DW6fPWbjbtP', logos: ['lycanfitnessec'], brand: 'Lycan Fitness', line: 'Su primera línea de equipo para el gym, con código propio: Scar2026.', date: 'Abr 2026', likes: 4644, comments: 138 },
  { code: 'DVhCo4CAZuh', logos: ['sedal'], brand: 'Sedal', line: 'Cuatro tips de sol y playa que su comunidad guardó para el viaje.', date: 'Mar 2026', likes: 557, comments: 40 },
  { code: 'DSD2BZoDTZO', logos: ['herbalmax.ec'], brand: 'HerbalMax', line: 'Una receta fácil, con pocos ingredientes, hecha para guardar.', date: 'Dic 2025', likes: 2692, comments: 45 },
  { code: 'DNQhZGkNjRa', logos: ['sottile.ec'], brand: 'Sottile', line: 'Humor y producto en el mismo reel, sin sonar a anuncio.', date: 'Ago 2025', likes: 790, comments: 20 },
  { code: 'DM_huS0s4hj', logos: ['guitigoficial', 'tropicalec', '220voficial', 'quintuplesec'], brand: 'Guitig · Tropical · 220V · Quintuples', line: 'Cuatro marcas, un solo reel en familia.', date: 'Ago 2025', likes: 813, comments: 38 },
  { code: 'DLVB50NsfyE', logos: ['kitkatec'], brand: 'KitKat', line: 'Una pausa consciente, contada a su manera.', date: 'Jun 2025', likes: 658, comments: 66 },
  { code: 'DeZjMe-RbhY', logos: ['esika.oficial'], brand: 'Ésika', line: 'Glow up de labios con el Hidra Glow, en su tono de siempre.', date: 'Oct 2026', likes: 1462, comments: 54 },
  { code: 'DGecUDTPYCj', logos: ['guitigoficial'], brand: 'Guitig', line: 'A la calle, con gente real, a probar la naranja mandarina.', date: 'Feb 2025', likes: 1487, comments: 33 },
  { code: 'DGby0gFS9zV', logos: ['lbelonline'], brand: "L'Bel", line: 'Skin care que nadie pidió y todos guardaron.', date: 'Feb 2025', likes: 433, comments: 39 },
  { code: 'DDheVYcu8Re', logos: ['dr.dry_ecuador'], brand: 'Dr. Dry', line: 'Directo y sin filtro: el combo que de verdad funciona.', date: 'Dic 2024', likes: 3984, comments: 63 },
  { code: 'C-2wDIRuBq6', logos: ['itb_ec'], brand: 'ITB', line: 'Becas del 100 % para mujeres jóvenes de cinco provincias.', date: 'Ago 2024', likes: 1455, comments: 27 },
  { code: 'C7uF_GDyCFo', logos: ['lorealpro'], brand: "L'Oréal Professionnel", line: 'Reparación molecular, con resultado real en el salón.', date: 'Jun 2024', likes: 1215, comments: 52 },
] as const

/** Logos = foto de perfil de su Instagram (public/media-kit/brands/<usuario>.webp); seguidores al 06/12/2026. */
const BRANDS: Record<string, { name: string; followers: number }> = {
  lycanfitnessec: { name: 'Lycan Fitness', followers: 82360 },
  sedal: { name: 'Sedal', followers: 78254 },
  'herbalmax.ec': { name: 'HerbalMax', followers: 17785 },
  'sottile.ec': { name: 'Sottilé', followers: 11472 },
  guitigoficial: { name: 'Güitig', followers: 51413 },
  tropicalec: { name: 'Tropical', followers: 19196 },
  '220voficial': { name: '220V', followers: 11611 },
  quintuplesec: { name: 'Quintuples', followers: 880 },
  kitkatec: { name: 'KitKat', followers: 15466 },
  'esika.oficial': { name: 'Ésika', followers: 796329 },
  lbelonline: { name: "L'Bel", followers: 653814 },
  'dr.dry_ecuador': { name: 'Dr. Dry', followers: 54299 },
  itb_ec: { name: 'ITB', followers: 133312 },
  lorealpro: { name: "L'Oréal Professionnel", followers: 2454593 },
}
const logo = (h: string) => `/media-kit/brands/${h}.webp`
const MARQUEE = Object.keys(BRANDS)

// Muro de marcas: el reel se reproduce al pasar el mouse o, en celular, al quedar a la vista
const canHover = typeof window !== 'undefined' && matchMedia('(hover: hover)').matches
function playCard(e: Event, on: boolean) {
  const v = (e.currentTarget as HTMLElement).querySelector('video')
  if (!v || motionReduced()) return
  if (on) { v.preload = 'auto'; v.play().catch(() => {}) } else v.pause()
}
const motionReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// "Colaborar": viaje suave hasta el formulario (atraviesa la escena 3D) y la sección ya aparece lista al llegar
function goColaborar(e: MouseEvent) {
  const sec = document.getElementById('colaborar')
  if (!sec) return
  e.preventDefault()
  if (isMobile() && offerState.value !== 'done') {
    sec.scrollIntoView()
    return openSheet()
  }
  const reveal = sec.querySelectorAll('.mk-reveal')
  const land = () => {
    history.replaceState(null, '', '#colaborar')
    sec.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  if (motionReduced()) {
    gsap.set(reveal, { y: 0, opacity: 1 })
    sec.scrollIntoView()
    return land()
  }
  const head = document.querySelector<HTMLElement>('.mk__bar')?.offsetHeight ?? 64
  const anchor = sec.querySelector<HTMLElement>('.offer__wrap') ?? sec
  // Destino en píxeles; +32 por el desplazamiento inicial de la animación de entrada
  const y = Math.max(0, anchor.getBoundingClientRect().top + scrollY - head - 48)
  const far = Math.abs(y - scrollY) > innerHeight * 3
  // Respaldo: si el viaje no llega (en iOS el navegador puede cortar la animación), salta directo
  const ensure = () => {
    gsap.set(reveal, { y: 0, opacity: 1 })
    if (Math.abs(scrollY - y) > 40) window.scrollTo({ top: y })
    land()
  }
  // Sin autoKill: en celular lo dispara la barra del navegador y la animación se corta en el primer cuadro
  gsap.timeline({ onComplete: ensure, onInterrupt: ensure })
    .to(window, { duration: far ? 1.8 : 1.1, ease: 'power3.inOut', scrollTo: { y, autoKill: false } })
    .to(reveal, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform' }, '-=0.45')
}
let cardObserver: IntersectionObserver | null = null
function watchCards() {
  if (canHover || motionReduced()) return
  cardObserver = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target.querySelector('video')
      if (!v) continue
      if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}) } else v.pause()
    }
  }, { threshold: 0.6 })
  document.querySelectorAll('.work__card').forEach((el) => cardObserver!.observe(el))
}

const CREDENTIALS = [
  ['ISSA', 'Entrenadora personal certificada · EE. UU.'],
  ['IFBB', 'Federación Internacional de Fitness y Fisicoculturismo'],
  ['ESPE', 'Universidad de las Fuerzas Armadas'],
  ['FEFICULP', 'Federación de Fisicoculturismo de Pichincha'],
  ['RCP', 'Reanimación cardiopulmonar'],
] as const

// shortcut: cifras escritas a mano el 06/12/2026; Instagram se reemplaza solo con la API, TikTok no tiene API conectada.
const STATIC = { igFollowers: 337818, tiktokFollowers: 437900, tiktokLikes: 12500000 }

const reelSrc = (code: string) => ({ cover: `/media-kit/reels/${code}.webp`, video: `/media-kit/reels/${code}.mp4` })
const { scarlett } = useCloudinary()

const data = shallowRef<MediaKitData | null>(null)
const now = ref(Date.now())
const active = ref(-1)
const paused = ref(false)
const motion = ref(true)

const root = ref<HTMLElement>()
const stage = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const intro = ref<HTMLElement>()
const card = ref<HTMLElement>()

const fmt = new Intl.NumberFormat('es-EC')
const compact = new Intl.NumberFormat('es-EC', { notation: 'compact', maximumFractionDigits: 1 })
const n = (v: number | null | undefined) => (v == null ? '—' : fmt.format(v))
const c = (v: number | null | undefined) => (v == null ? '—' : compact.format(v))

const followers = computed(() => data.value?.profile.followers ?? STATIC.igFollowers)
const ago = computed(() => {
  if (!data.value) return ''
  const min = Math.max(0, Math.round((now.value - Date.parse(data.value.updatedAt)) / 60000))
  return min < 1 ? 'hace segundos' : `hace ${min} min`
})

const stats = computed(() => {
  const d = data.value
  return [
    { label: 'Seguidores en Instagram', value: c(followers.value), live: !!d },
    { label: 'Seguidores en TikTok', value: c(STATIC.tiktokFollowers), live: false },
    { label: 'Me gusta en TikTok', value: c(STATIC.tiktokLikes), live: false },
    { label: 'Cuentas alcanzadas · 28 días', value: d?.account28d.reach != null ? c(d.account28d.reach) : null, live: true },
    { label: 'Visualizaciones · 28 días', value: d?.account28d.views != null ? c(d.account28d.views) : null, live: true },
    { label: 'Cuentas que interactuaron · 28 días', value: d?.account28d.accountsEngaged != null ? c(d.account28d.accountsEngaged) : null, live: true },
    { label: 'Interacciones · 28 días', value: d?.account28d.interactions != null ? c(d.account28d.interactions) : null, live: true },
  ].filter((s) => s.value)
})

const reelStats = (i: number) => {
  const r = REELS[i]!
  const live = data.value?.featured[r.code]
  return [
    ['Reproducciones', live?.views],
    ['Alcance', live?.reach],
    ['Me gusta', live?.likes ?? r.likes],
    ['Comentarios', live?.comments ?? r.comments],
    ['Guardados', live?.saves],
  ].filter(([, v]) => v != null) as [string, number][]
}

const GENDER: Record<string, string> = { F: 'Mujeres', M: 'Hombres', U: 'Sin dato' }
const regions = new Intl.DisplayNames(['es'], { type: 'region' })
// Instagram manda países en ISO ("EC") y ciudades como "Guayaquil, Guayas Province"
const label = (k: string) => GENDER[k] ?? (/^[A-Z]{2}$/.test(k) ? regions.of(k) ?? k : k.split(',')[0]!)
const pct = (list: Breakdown) => {
  const total = list.reduce((s, x) => s + x.value, 0) || 1
  return list.map((x) => ({ key: label(x.key), pct: Math.round((x.value / total) * 100) }))
}
const audience = computed(() => {
  const a = data.value?.audience
  if (!a) return null
  return {
    gender: pct(a.gender),
    age: pct([...a.age].sort((x, y) => x.key.localeCompare(y.key))),
    country: pct(a.country).slice(0, 5),
    city: pct(a.city).slice(0, 5),
  }
})

let scene: Awaited<ReturnType<typeof import('@/composables/mediaKitScene').createMediaKitScene>> | null = null
let ctx: gsap.Context | null = null
let tick = 0
let progress: ScrollTrigger | null = null

async function loadData() {
  try {
    const res = await fetch(`${API_BASE_URL}/media-kit`)
    if (res.ok) data.value = (await res.json()).data ?? null
    // Audiencia y posts agregan secciones: recalcula dónde empieza cada animación
    await nextTick()
    ScrollTrigger.refresh()
  } catch { /* sin conexión: quedan las cifras fijas */ }
}

function onResize() { scene?.resize() }

/** Lo recibe Alberto (agentes.scarlettcordova.com): califica la oferta y redacta la respuesta para aprobar. */
const OFFERS_URL = 'https://agentes.scarlettcordova.com/api/ofertas'
const TARIFAS_URL = 'https://agentes.scarlettcordova.com/api/tarifas'
const PRECAL_URL = 'https://agentes.scarlettcordova.com/api/precalificar'
const BORRADOR_URL = 'https://agentes.scarlettcordova.com/api/borrador'
const AGENDADA_URL = 'https://agentes.scarlettcordova.com/api/agendada'
type Opt = readonly [value: string, text: string, hint?: string, icon?: string]
const STEP1 = {
  objetivo: { label: '¿Qué quiere lograr tu marca?', options: [
    ['vender', 'Vender más', 'Que su comunidad compre', 'fa-cart-shopping'],
    ['lanzar', 'Lanzar un producto', 'Que se hable de lo nuevo', 'fa-rocket'],
    ['conocer', 'Que más gente nos conozca', 'Alcance y recordación', 'fa-bullhorn'],
    ['trafico', 'Llevar gente a mi tienda o web', 'Visitas con intención', 'fa-store'],
    ['contenido', 'Contenido para mis redes', 'Videos que puedo reutilizar', 'fa-camera'],
  ] as Opt[] },
}
// Piezas del media kit. Los precios no viven en el navegador: la marca solo ve un rango que calcula el servidor.
const RATES = [
  { key: 'reel', label: 'Reel', where: 'Instagram', icon: 'fa-solid fa-clapperboard' },
  { key: 'tiktok', label: 'Video', where: 'TikTok', icon: 'fa-brands fa-tiktok' },
  { key: 'post', label: 'Post', where: 'Instagram', icon: 'fa-solid fa-image' },
  { key: 'story', label: 'Historia', where: 'Instagram', icon: 'fa-solid fa-circle-play' },
] as const
type RateKey = (typeof RATES)[number]['key']
const MONTHS = [[1, '1 mes'], [3, '3 meses'], [6, '6 meses']] as const
const qty = reactive<Record<RateKey, number>>({ reel: 1, tiktok: 0, post: 0, story: 0 })
const months = ref<number>(1)
const bump = (k: RateKey, d: number) => { qty[k] = Math.min(20, Math.max(0, qty[k] + d)) }
const totalPieces = computed(() => RATES.reduce((t, r) => t + qty[r.key], 0) * months.value)
const LEVELS = [
  { min: 1, name: 'Prueba', icon: 'fa-seedling' },
  { min: 4, name: 'Campaña', icon: 'fa-layer-group' },
  { min: 10, name: 'Embajadora', icon: 'fa-crown' },
] as const
const level = computed(() => {
  const i = LEVELS.findLastIndex((l) => totalPieces.value >= l.min)
  const nextLevel = LEVELS[i + 1]
  return {
    current: LEVELS[Math.max(0, i)]!,
    next: nextLevel,
    missing: nextLevel ? nextLevel.min - totalPieces.value : 0,
    progress: nextLevel ? Math.min(1, totalPieces.value / nextLevel.min) : 1,
  }
})
// Los descuentos los define el servidor de Alberto (GET /api/tarifas, sin precios), el mismo que usa el cotizador del panel.
// shortcut: estos valores solo se usan si esa API no responde.
interface Tarifas {
  paquete: { min: number; pct: number }[]
  paqueteMotivo: string
  duracion: Record<string, number>
  duracionMotivo: string
  validezDias: number
}
const tarifas = ref<Tarifas>({
  paquete: [{ min: 3, pct: 0.1 }, { min: 6, pct: 0.15 }],
  paqueteMotivo: 'Varias piezas se graban en una misma producción: menos días de rodaje y un solo guion base para todo el paquete.',
  duracion: { 1: 0, 3: 0.1, 6: 0.2 },
  duracionMotivo: 'Con meses de anticipación Scarlett integra tu marca a su contenido, y la repetición crea recordación: tu marca pasa a ser parte de su rutina.',
  validezDias: 15,
})
async function loadTarifas() {
  try {
    const res = await fetch(TARIFAS_URL)
    const body = await res.json()
    if (res.ok && body.ok && body.tarifas?.paquete) tarifas.value = body.tarifas
  } catch { /* se quedan los valores de respaldo */ }
}
const pkgSteps = computed(() => [...tarifas.value.paquete].sort((a, b) => a.min - b.min))
const perMonthPieces = computed(() => RATES.reduce((t, r) => t + qty[r.key], 0))
const discounts = computed(() => {
  const t = tarifas.value
  const pkg = pkgSteps.value.filter((x) => perMonthPieces.value >= x.min).at(-1)?.pct ?? 0
  const dur = t.duracion[String(months.value)] ?? 0
  return [
    pkg && { key: 'paquete', pct: pkg, title: `Paquete de ${perMonthPieces.value} piezas al mes`, why: t.paqueteMotivo },
    dur && { key: 'duracion', pct: dur, title: `Campaña de ${months.value} meses`, why: t.duracionMotivo },
  ].filter(Boolean) as { key: string; pct: number; title: string; why: string }[]
})
// Los descuentos se encadenan (cada uno sobre lo que deja el anterior), como calcular() del servidor
const totalOff = computed(() => 1 - discounts.value.reduce((t, d) => t * (1 - d.pct), 1))
const off = (v: number) => `${Math.round(v * 100)} %`
// Siguiente escalón de descuento, para invitar a subir el paquete
const nextDeal = computed(() => {
  const n = perMonthPieces.value
  const step = pkgSteps.value.find((x) => x.min > n)
  if (step) {
    const k = step.min - n
    return `Con ${k} ${k === 1 ? 'pieza' : 'piezas'} más al mes, el descuento por paquete ${n < pkgSteps.value[0]!.min ? 'empieza en' : 'sube a'} ${off(step.pct)}.`
  }
  const d = tarifas.value.duracion
  const better = Object.entries(d).map(([m, p]) => [Number(m), p] as const).filter(([m, p]) => m > months.value && p > (d[String(months.value)] ?? 0)).sort((a, b) => a[0] - b[0])[0]
  return better ? `Si la campaña dura ${better[0]} meses, el descuento por duración sube a ${off(better[1])}.` : null
})
const fmtDate = (d: Date) => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' })
const quoteValidUntil = computed(() => fmtDate(new Date(Date.now() + tarifas.value.validezDias * 864e5)))

// Respuesta del servidor al enviar: número de cotización y rango aproximado. El precio exacto se da en la reunión.
interface ServerQuote {
  numero: string
  rango: [number, number] | null
  validaHasta: string
  descuentos: { clave: string; titulo: string; pct: number; porque: string }[]
  lineas: { clave: string; nombre: string; red: string; cantidad: number }[]
}
const serverQuote = ref<ServerQuote | null>(null)
// Calendario de Scarlett (LeadConnector): solo si el servidor de Alberto dice que la oferta califica
const BOOKING_URL = 'https://api.leadconnectorhq.com/widget/booking/GOBpcAugh6qOUfeJGUbO'
const canBook = ref(false)
const finalQuote = computed<ServerQuote>(() => ({
  numero: '',
  validaHasta: '',
  descuentos: discounts.value.map((d) => ({ clave: d.key, titulo: d.title, pct: d.pct, porque: d.why })),
  lineas: RATES.filter((r) => qty[r.key]).map((r) => ({ clave: r.key, nombre: r.label, red: r.where, cantidad: qty[r.key] * months.value })),
  ...serverQuote.value,
  rango: serverQuote.value?.rango ?? precal.value?.rango ?? null,
}))
// Valor de lo que compra: cuánto cuesta cada reproducción con el punto medio del rango
const perView = computed(() => {
  const r = finalQuote.value.rango
  return r && target.value.views ? (r[0] + r[1]) / 2 / target.value.views : null
})
const usdRange = (r: [number, number]) => `${usd(r[0])} – ${usd(r[1])}`

// Calendario: el widget de LeadConnector avisa a esta página cuando la marca agenda y cuánto mide
const booked = ref(false)
const bookH = ref(0)
const bookSrc = computed(() => {
  const [first = '', ...last] = sentName.value.trim().split(/\s+/)
  const q = new URLSearchParams({ first_name: first, last_name: last.join(' '), email: sentEmail.value, phone: sentPhone.value })
  return `${BOOKING_URL}?${q}`
})
function onWidgetMessage(e: MessageEvent) {
  if (!/^https:\/\/([a-z0-9-]+\.)*(leadconnectorhq|msgsndr)\.com$/.test(e.origin) || !Array.isArray(e.data)) return
  if (e.data[0] === 'highlevel.setHeight' && typeof e.data[1]?.height === 'number') bookH.value = Math.min(1400, Math.max(560, e.data[1].height))
  if (e.data[0] === 'msgsndr-booking-complete' && !booked.value) {
    booked.value = true
    if (finalQuote.value.numero) navigator.sendBeacon(AGENDADA_URL, JSON.stringify({ numero: finalQuote.value.numero }))
    nextTick(() => document.querySelector('.booked')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
}
const finalValid = computed(() => (finalQuote.value.validaHasta ? fmtDate(new Date(`${finalQuote.value.validaHasta}T12:00:00`)) : quoteValidUntil.value))
function printQuote() { window.print() }

const pkgError = ref('')
const sentBrand = ref('')
const sentEmail = ref('')
const sentName = ref('')
const sentPhone = ref('')
const quoteLines = computed(() => RATES.filter((r) => qty[r.key]).map((r) => ({
  text: `${qty[r.key] * months.value} × ${r.label} ${r.where === 'TikTok' ? 'en TikTok' : ''}`.trim(),
})))
const money = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const usd = (v: number) => money.format(v)
// El contrato de Alberto pide tipo y presupuesto: el tipo sale de las piezas; el presupuesto lo calcula el servidor
const derivedTipo = computed(() => (months.value > 1 ? 'embajadora' : totalPieces.value > 1 ? 'campana' : 'reel'))
const STEP3 = {
  cuando: { label: '¿Para cuándo?', options: [['este-mes', 'Este mes'], ['1-3-meses', 'En 1 a 3 meses'], ['explorando', 'Estoy explorando']] as Opt[] },
  decide: { label: '¿Quién aprueba la colaboración?', options: [['yo', 'Yo decido'], ['comparto', 'Lo decido con mi equipo'], ['otro', 'Otra persona']] as Opt[] },
}
const FONDOS: Opt[] = [['aprobado', 'Sí, está aprobado'], ['en-proceso', 'Lo estamos aprobando'], ['no', 'Aún no']]
const ALL = { ...STEP1, ...STEP3, fondos: { label: 'Presupuesto', options: FONDOS } }
const STEPS = ['Objetivo', 'Tu paquete', 'Fechas', 'Contacto'] as const
const step = ref(0)
// Celular: el formulario se abre como hoja a pantalla completa con las cifras arriba y los botones abajo
const sheet = ref(false)
const isMobile = () => matchMedia('(max-width: 760px)').matches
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
const pick = ref<Record<string, string>>({})
const labelOf = (name: keyof typeof ALL) => ALL[name].options.find((o) => o[0] === pick.value[name])?.[1]

// Panel "Tu campaña": medianas reales de sus reels para marcas (conservador: un viral no infla la cifra)
type Metric = 'views' | 'reach' | 'interactions' | 'acts'
// shortcut: medianas del 06/12/2026 para cuando la API no responde; con datos en vivo se recalculan.
const FALLBACK: Record<Metric, number> = { views: 65000, reach: 34000, interactions: 1500, acts: 65 }
const median = (v: number[]) => {
  const a = [...v].sort((x, y) => x - y)
  return a.length ? (a.length % 2 ? a[(a.length - 1) / 2]! : (a[a.length / 2 - 1]! + a[a.length / 2]!) / 2) : 0
}
const reelMetrics = computed(() => REELS.map((r, i) => {
  const f = data.value?.featured[r.code]
  return {
    i,
    views: f?.views ?? 0,
    reach: f?.reach ?? 0,
    interactions: (f?.likes ?? r.likes) + (f?.comments ?? r.comments) + (f?.saves ?? 0) + (f?.shares ?? 0),
    acts: (f?.saves ?? 0) + (f?.shares ?? 0),
    comments: f?.comments ?? r.comments,
  }
}))
const perPiece = computed<Record<Metric, number>>(() => {
  if (!data.value) return FALLBACK
  const m = reelMetrics.value
  const med = (k: Metric) => median(m.map((x) => x[k]).filter((x) => x > 0)) || FALLBACK[k]
  return { views: med('views'), reach: med('reach'), interactions: med('interactions'), acts: med('acts') }
})
// Solo los reels de Instagram tienen cifras por pieza en la API: el resto no suma a la estimación
const reelPieces = computed(() => qty.reel * months.value)
// shortcut: TikTok no tiene API conectada; promedio que reporta Scarlett (50–60 mil por video), se usa el piso.
const TIKTOK_AVG_VIEWS = 50000
// shortcut: historias sin API de promedio; Scarlett reporta 30–50 mil vistas por historia, se usa el piso.
const STORY_AVG_VIEWS = 30000
const target = computed(() => {
  const k = reelPieces.value
  const p = perPiece.value
  const ig = p.views * k
  const tt = TIKTOK_AVG_VIEWS * qty.tiktok * months.value
  const st = STORY_AVG_VIEWS * qty.story * months.value
  // shortcut: sin datos de alcance de TikTok/historias; se usa la proporción alcance/vistas de sus reels
  const ratio = p.views ? p.reach / p.views : 0.5
  return { views: ig + tt + st, igViews: ig + st, ttViews: tt, reach: p.reach * k + Math.round((tt + st) * ratio), interactions: p.interactions * k, acts: p.acts * k }
})
// Los números cuentan hacia su nuevo valor cada vez que la marca elige algo
const shown = reactive({ views: 0, igViews: 0, ttViews: 0, reach: 0, interactions: 0, acts: 0 })
watch(target, (t) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) Object.assign(shown, t)
  else gsap.to(shown, { ...t, duration: 0.9, ease: 'power3.out', overwrite: true })
}, { immediate: true })

const FOCUS: Record<string, { metric: Metric | 'comments'; tag: string }> = {
  vender: { metric: 'acts', tag: 'Señal de compra' },
  lanzar: { metric: 'views', tag: 'Clave para lanzar' },
  conocer: { metric: 'reach', tag: 'Clave para que te conozcan' },
  trafico: { metric: 'interactions', tag: 'Gente que pregunta' },
  contenido: { metric: 'views', tag: 'Rendimiento del video' },
}
const focus = computed(() => FOCUS[pick.value.objetivo ?? ''] ?? null)
const KPIS = computed(() => [
  { key: 'reach', label: 'Personas alcanzadas', value: shown.reach },
  { key: 'interactions', label: 'Interacciones', value: shown.interactions },
  { key: 'acts', label: 'Compartidos y guardados', value: shown.acts },
] as const)

const usd2 = (v: number) => `$${v.toFixed(2).replace('.', ',')}`

// "Su comunidad compra": datos reales de sus reels con marcas
const intent = computed(() => data.value?.purchaseIntent ?? null)
const intentQuotes = computed(() => (intent.value?.examples ?? []).filter((q) => typeof q === 'object').map((q) => ({ ...q, reel: REELS.find((r) => r.code === q.code) })))
const brandActs = computed(() => reelMetrics.value.reduce((s, m) => s + m.acts, 0))
const brandComments = computed(() => reelMetrics.value.reduce((s, m) => s + m.comments, 0))

// Caso real: el reel de marca que mejor rindió en lo que la marca quiere lograr
const realCase = computed(() => {
  const obj = pick.value.objetivo
  const m = reelMetrics.value
  let best = m[0]!
  if (obj === 'lanzar') best = m.find((x) => REELS[x.i]!.code === 'DeZjMe-RbhY') ?? best
  else if (obj === 'vender') best = m.find((x) => REELS[x.i]!.code === 'DW6fPWbjbtP') ?? best
  else {
    const k: 'views' | 'reach' | 'comments' = obj === 'conocer' ? 'reach' : obj === 'trafico' ? 'comments' : 'views'
    best = m.reduce((a, b) => (b[k] > a[k] ? b : a))
  }
  const r = REELS[best.i]!
  const facts = [
    best.views ? `${c(best.views)} reproducciones` : null,
    best.acts ? `${n(best.acts)} compartidos y guardados` : null,
    `${n(best.comments)} comentarios`,
  ].filter(Boolean).join(' · ')
  return { r, facts }
})

// Real, últimos 28 días: qué parte de quienes la ven hace algo
const actRate = computed(() => {
  const a = data.value?.account28d
  return a?.reach && a.accountsEngaged ? (a.accountsEngaged / a.reach) * 100 : null
})

const offerState = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
const offerError = ref('')
const formEl = ref<HTMLFormElement>()

// :user-invalid ya pinta el error; esto mantiene aria-invalid igual para lectores de pantalla
// Calificación en vivo: el servidor de Alberto aplica la misma regla que al enviar, con lo que la marca va eligiendo y escribiendo.
// La marca solo ve si ya puede agendar o una pista para lograrlo; nunca su nivel.
const precal = ref<{ agendar: boolean; pistas: string[]; rango: [number, number] | null } | null>(null)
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
    fondos: pick.value.fondos ?? '',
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
    if (res.ok && r.ok) precal.value = { agendar: !!r.agendar, pistas: Array.isArray(r.pistas) ? r.pistas.slice(0, 2) : [], rango: Array.isArray(r.rango) ? r.rango : null }
  } catch { /* sin conexión o abortada: se mantiene el último estado */ }
}
watch([() => ({ ...qty }), months, () => pick.value.decide, () => pick.value.cuando, () => pick.value.fondos, step], schedulePrecal, { deep: true })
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
    mensaje: f.mensaje, decide: pick.value.decide, cuando: pick.value.cuando, fondos: pick.value.fondos,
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
  const offs = discounts.value.map((d) => `${d.title} −${off(d.pct)}`).join(', ')
  const quote = `Cotización web: ${quoteLines.value.map((l) => l.text).join(', ')}${months.value > 1 ? ` (${months.value} meses)` : ''}${offs ? `; ${offs}` : ''}`
  rest.mensaje = [`Objetivo: ${labelOf('objetivo') ?? objetivo}`, quote, rest.mensaje].filter(Boolean).join('\n')
  rest.tipo = derivedTipo.value
  sentBrand.value = rest.marca ?? ''
  sentEmail.value = rest.correo ?? ''
  sentName.value = rest.nombre ?? ''
  sentPhone.value = rest.whatsapp ?? ''
  rest.fondos = pick.value.fondos ?? ''
  rest.token = draftToken
  offerState.value = 'sending'
  offerError.value = ''
  try {
    const cotizacion = { piezas: { ...qty }, meses: months.value }
    const res = await fetch(OFFERS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...rest, cotizacion }) })
    const body = await res.json().catch(() => ({}))
    if (!res.ok || !body.ok) throw new Error(body.error || 'No pudimos enviar tu propuesta. Intenta de nuevo en un momento.')
    serverQuote.value = body.cotizacion ?? null
    canBook.value = body.agendar === true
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

function togglePause() {
  paused.value = !paused.value
  scene?.setPaused(paused.value)
}

onMounted(async () => {
  loadData()
  loadTarifas()
  window.addEventListener('message', onWidgetMessage)
  watchCards()
  tick = window.setInterval(() => { now.value = Date.now(); if (Date.now() % 600000 < 30000) loadData() }, 30000)

  // Línea de avance: con ScrollTrigger y no con animation-timeline, que en Safari de iPhone se llenaba y volvía a cero
  const bar = document.querySelector<HTMLElement>('.mk__progress')
  progress = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (st) => bar?.style.setProperty('transform', `scaleX(${st.progress.toFixed(4)})`) })

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = document.createElement('canvas').getContext('webgl2')
  if (reduce || !gl) { motion.value = false; return }

  const mobile = window.innerWidth < 768
  // Con el dedo, encajar en cada reel se siente como si la página te subiera y bajara sola
  const touch = matchMedia('(pointer: coarse)').matches
  const { createMediaKitScene } = await import('@/composables/mediaKitScene')
  try {
    scene = await createMediaKitScene({
      canvas: canvas.value!,
      reels: REELS.map((r) => ({ code: r.code, ...reelSrc(r.code) })),
      photos: (['heroine', 'portrait', 'warm', 'editorial'] as const).map((k) => scarlett(k, { w: 640, format: 'webp' })),
      cutout: '/media-kit/scarlett.webp',
      mobile,
    })
  } catch {
    motion.value = false
    return
  }
  window.addEventListener('resize', onResize)

  const total = 2 + REELS.length + 1
  const state = { p: 0 }
  ctx = gsap.context(() => {
    gsap.to(state, {
      p: total,
      ease: 'none',
      onUpdate: () => {
        const p = state.p
        scene?.setProgress(p)
        const step = p - 2
        const i = Math.floor(step)
        const t = step - i
        active.value = i >= 0 && i < REELS.length ? i : -1
        intro.value?.style.setProperty('--o', String(1 - Math.min(1, p / 0.45)))
        const k = Math.min(1, t / 0.18) * (1 - Math.max(0, (t - 0.82) / 0.18))
        card.value?.style.setProperty('--o', String(active.value < 0 ? 0 : k))
      },
      scrollTrigger: {
        trigger: stage.value,
        start: 'top top',
        end: () => `+=${window.innerHeight * total * (mobile ? 0.75 : 0.9)}`,
        pin: true,
        scrub: mobile ? 0.6 : 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        snap: touch ? undefined : {
          // Solo encaja en los reels; el túnel se recorre libre
          snapTo: (v: number) => {
            const p = v * total
            if (p < 1.6 || p > total - 0.6) return v
            return (Math.min(REELS.length - 1, Math.max(0, Math.round(p - 2.5))) + 2.5) / total
          },
          duration: { min: 0.25, max: 0.8 },
          delay: 0.15,
          inertia: false,
          ease: 'power2.inOut',
        },
        onToggle: (self) => scene?.setRunning(self.isActive),
      },
    })
    gsap.set('.mk-reveal', { y: 32, opacity: 0 })
    ScrollTrigger.batch('.mk-reveal', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }),
    })
  }, root.value)
})

onBeforeUnmount(() => {
  cardObserver?.disconnect()
  window.clearInterval(tick)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('message', onWidgetMessage)
  progress?.kill()
  ctx?.revert()
  scene?.dispose()
})
</script>

<template>
  <div ref="root" class="mk" :class="{ 'mk--static': !motion, 'mk--paused': paused }">
    <header class="mk__bar">
      <a href="/" class="mk__brand">
        <img class="mk__avatar" :src="scarlett('portrait', { w: 96, h: 96, crop: 'thumb', gravity: 'face', format: 'webp' })" alt="" width="36" height="36" />
        <span class="mk__id">
          <span class="mk__name">Scarlett Córdova<i class="fa-solid fa-circle-check" aria-hidden="true"></i></span>
          <span class="mk__tag"><span v-if="data" class="mk__dot" aria-hidden="true"></span>Media kit 2026</span>
        </span>
      </a>
      <p class="mk__reach"><strong>{{ c(followers + STATIC.tiktokFollowers) }}</strong> seguidores <span><i class="fa-brands fa-instagram" aria-hidden="true"></i> <i class="fa-brands fa-tiktok" aria-hidden="true"></i></span></p>
      <p class="live" :class="{ 'live--on': data }" role="status">
        <span class="live__dot" aria-hidden="true"></span>
        <template v-if="data"><span class="live__txt">En vivo</span><span class="live__more"> · {{ ago }}</span></template>
        <template v-else><span class="live__more">Cifras al </span>6 dic 2026</template>
      </p>
      <a class="mk__cta" href="#colaborar" @click="goColaborar">Colaborar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      <button v-if="motion" type="button" class="mk__pause" @click="togglePause">
        <i :class="paused ? 'fa-solid fa-play' : 'fa-solid fa-pause'" aria-hidden="true"></i>
        {{ paused ? 'Reanudar' : 'Pausar' }}
      </button>
      <span class="mk__progress"></span>
    </header>

    <!-- Escena 3D: túnel → sala → reels, todo con el scroll -->
    <section v-if="motion" ref="stage" class="stage" aria-label="Reels destacados">
      <canvas ref="canvas" class="stage__canvas" aria-hidden="true"></canvas>

      <div ref="intro" class="stage__intro">
        <p class="eyebrow">Media kit · 2026</p>
        <h1>Scarlett<br />Córdova</h1>
        <p class="stage__sub">Entrenadora certificada · fitness, salud y belleza · Ecuador</p>
        <p class="stage__count">
          <strong>{{ c(followers) }}</strong> en Instagram · <strong>{{ c(STATIC.tiktokFollowers) }}</strong> en TikTok
        </p>
        <p class="stage__hint"><i class="fa-solid fa-arrow-down" aria-hidden="true"></i> Desliza para entrar</p>
      </div>

      <article v-if="active >= 0" ref="card" class="reel">
        <p class="reel__n">{{ String(active + 1).padStart(2, '0') }} / {{ REELS.length }} · {{ REELS[active]!.date }}</p>
        <div class="reel__logos">
          <img v-for="h in REELS[active]!.logos" :key="h" :src="logo(h)" :alt="BRANDS[h]?.name" width="44" height="44" />
        </div>
        <h2 class="reel__brand">{{ REELS[active]!.brand }}</h2>
        <p class="reel__line">{{ REELS[active]!.line }}</p>
        <dl class="reel__stats">
          <div v-for="[label, value] in reelStats(active)" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ n(value) }}</dd>
          </div>
        </dl>
        <a class="reel__link" :href="`https://www.instagram.com/reel/${REELS[active]!.code}/`" target="_blank" rel="noopener">
          Ver el reel <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      </article>
      <article v-else ref="card" class="reel" aria-hidden="true"></article>
    </section>

    <!-- Sin animación: los mismos reels en una grilla -->
    <section v-else class="still">
      <p class="eyebrow">Media kit · 2026</p>
      <h1>Scarlett Córdova</h1>
      <p class="stage__sub">Entrenadora certificada · fitness, salud y belleza · Ecuador</p>
      <ul class="still__grid">
        <li v-for="(r, i) in REELS" :key="r.code">
          <a :href="`https://www.instagram.com/reel/${r.code}/`" target="_blank" rel="noopener">
            <img :src="reelSrc(r.code).cover" :alt="`Reel para ${r.brand}`" width="480" height="853" loading="lazy" />
            <strong>{{ r.brand }}</strong>
            <span>{{ reelStats(i).map(([l, v]) => `${c(v)} ${l.toLowerCase()}`).join(' · ') }}</span>
          </a>
        </li>
      </ul>
    </section>

    <div class="mk-after">
      <section class="band live-band">
        <p class="eyebrow mk-reveal">Las cifras</p>
        <h2 class="mk-reveal">¿Todavía te mandan el media kit en PDF?</h2>
        <p class="lead mk-reveal">
          Acá somos más avanzados. Estas cifras salen directo de la API de Instagram y se actualizan solas.
          Nada de capturas de hace tres meses.
        </p>
        <ul class="stats">
          <li v-for="s in stats" :key="s.label" class="stat mk-reveal">
            <strong>{{ s.value }}</strong>
            <span>{{ s.label }}</span>
            <em v-if="s.live && data" class="stat__live">en vivo</em>
          </li>
        </ul>
      </section>

      <section v-if="audience" class="band">
        <p class="eyebrow mk-reveal">Quién la ve</p>
        <h2 class="mk-reveal">Su audiencia</h2>
        <div class="aud">
          <div v-for="(list, title) in { 'Género': audience.gender, 'Edad': audience.age, 'Países': audience.country, 'Ciudades': audience.city }" :key="title" class="aud__col mk-reveal">
            <h3>{{ title }}</h3>
            <ul>
              <li v-for="x in list" :key="x.key">
                <span>{{ x.key }}</span>
                <span class="aud__bar"><span :style="{ inlineSize: `${x.pct}%` }"></span></span>
                <b>{{ x.pct }} %</b>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section class="band buy" aria-labelledby="buy-title">
        <p class="eyebrow mk-reveal">Una comunidad que compra</p>
        <h2 id="buy-title" class="mk-reveal">Cuando Scar recomienda, ellas compran</h2>
        <p class="lead mk-reveal">
          Sus seguidoras no la ven como una cuenta más: la siguen para entrenar, comer mejor y verse bien, y confían en lo que ella usa.
          Por eso preguntan dónde comprar, guardan el reel para después y se lo mandan a sus amigas.
        </p>
        <div v-if="intentQuotes.length" class="buy__feed">
          <p class="buy__feed-title mk-reveal"><span class="dot" aria-hidden="true"></span> Lo que escriben en sus reels con marcas · comentarios reales, en vivo</p>
          <ul class="buy__quotes" aria-label="Comentarios reales con intención de compra">
            <li v-for="q in intentQuotes" :key="q.text" class="mk-reveal">
              <a v-if="q.reel" :href="`https://www.instagram.com/reel/${q.code}/`" target="_blank" rel="noopener" class="buy__brand">
                <img v-for="h in q.reel.logos.slice(0, 1)" :key="h" :src="logo(h)" alt="" width="18" height="18" loading="lazy" />
                Reel con {{ q.reel.brand }}
              </a>
              <p>“{{ q.text }}”</p>
            </li>
          </ul>
        </div>

        <ul class="stats buy__stats">
          <li v-if="intent?.intent" class="stat mk-reveal">
            <strong>{{ n(intent.intent) }}</strong>
            <span>comentarios que preguntan el precio, dónde comprar o dicen “corro a comprar”, en sus reels con marcas</span>
            <em class="stat__live">en vivo</em>
          </li>
          <li v-if="brandActs" class="stat mk-reveal">
            <strong>{{ c(brandActs) }}</strong>
            <span>veces que guardaron o compartieron sus reels con marcas: el paso antes de comprar</span>
            <em v-if="data" class="stat__live">en vivo</em>
          </li>
          <li v-if="actRate" class="stat mk-reveal">
            <strong>{{ actRate.toFixed(1).replace('.', ',') }} %</strong>
            <span>de las cuentas que la ven interactúa con ella (últimos 28 días)</span>
            <em class="stat__live">en vivo</em>
          </li>
        </ul>
        <p class="buy__note mk-reveal">
          {{ intent?.analyzed ? `Analizamos ${n(intent.analyzed)} comentarios de sus ${REELS.length} reels con marcas; ` : `${n(brandComments)} comentarios en sus reels con marcas; ` }}los textos se muestran sin nombres.
          Caso Lycan Fitness: su línea de equipo para el gym con el código propio <strong>Scar2026</strong>.
        </p>
      </section>

      <section class="band work-band">
        <p class="eyebrow mk-reveal">Ya confiaron en ella</p>
        <h2 class="mk-reveal">Marcas que crecieron con Scarlett</h2>
        <p class="lead mk-reveal">Pasa el cursor (o desliza en el celular) y mira el reel que hizo con cada marca, con sus cifras reales.</p>
      </section>

      <div class="marquee" aria-label="Marcas con las que trabajó">
        <div v-for="row in 2" :key="row" class="marquee__row" :class="{ 'marquee__row--rev': row === 2 }">
          <ul class="marquee__track">
            <li v-for="(h, i) in [...MARQUEE, ...MARQUEE]" :key="h + i" :aria-hidden="i >= MARQUEE.length">
              <img :src="logo(h)" :alt="BRANDS[h]!.name" width="64" height="64" loading="lazy" />
              <span>{{ BRANDS[h]!.name }}</span>
            </li>
          </ul>
        </div>
      </div>

      <section class="band work-band work-band--grid">
        <ul class="work">
          <li v-for="(r, i) in REELS" :key="r.code" class="work__card mk-reveal"
            @pointerenter="canHover && playCard($event, true)" @pointerleave="canHover && playCard($event, false)"
            @focusin="playCard($event, true)" @focusout="playCard($event, false)">
            <a :href="`https://www.instagram.com/reel/${r.code}/`" target="_blank" rel="noopener" :aria-label="`Ver el reel de ${r.brand} en Instagram`">
              <video :poster="reelSrc(r.code).cover" :src="reelSrc(r.code).video" muted loop playsinline preload="none" width="480" height="853" aria-hidden="true"></video>
              <span class="work__shade" aria-hidden="true"></span>
              <span class="work__logos">
                <img v-for="h in r.logos" :key="h" :src="logo(h)" alt="" width="40" height="40" loading="lazy" />
              </span>
              <span class="work__info">
                <strong>{{ r.brand }}</strong>
                <span>{{ reelStats(i).slice(0, 2).map(([l, v]) => `${c(v)} ${l.toLowerCase()}`).join(' · ') }}</span>
                <small>{{ r.date }} · <i class="fa-solid fa-play" aria-hidden="true"></i> Ver el reel</small>
              </span>
            </a>
          </li>
        </ul>
      </section>

      <section v-if="data?.recent?.length" class="band">
        <p class="eyebrow mk-reveal">Recién publicado</p>
        <h2 class="mk-reveal">Lo último en su Instagram</h2>
        <ul class="recent">
          <li v-for="m in data.recent.slice(0, 8)" :key="m.id" class="mk-reveal">
            <a :href="m.permalink" target="_blank" rel="noopener">
              <img :src="m.image" alt="Publicación reciente de Scarlett" width="300" height="375" loading="lazy" />
              <span><i class="fa-solid fa-heart" aria-hidden="true"></i> {{ c(m.likes) }}</span>
            </a>
          </li>
        </ul>
      </section>

      <section class="band">
        <p class="eyebrow mk-reveal">Respaldo</p>
        <h2 class="mk-reveal">No es solo contenido: está certificada</h2>
        <ul class="creds">
          <li v-for="[seal, what] in CREDENTIALS" :key="seal" class="mk-reveal"><b>{{ seal }}</b>{{ what }}</li>
        </ul>
        <a class="ghost mk-reveal" href="/#certificaciones">Ver los certificados</a>
      </section>

      <section id="colaborar" class="band offer">
        <p class="eyebrow mk-reveal">Trabajemos juntos</p>
        <h2 class="mk-reveal" tabindex="-1">Hagamos que tu marca venda más</h2>
        <p class="lead mk-reveal">Arma tu propuesta en 4 pasos y mira, con cifras reales de su Instagram, cuánta gente podría ver tu marca. Sin PDFs, sin esperar.</p>

        <article v-if="offerState === 'done'" class="final" role="status" aria-labelledby="final-title">
          <header class="final__head">
            <div>
              <p class="eyebrow">Cotización {{ finalQuote.numero || '' }} · {{ sentBrand }}</p>
              <h3 id="final-title">Tu campaña con Scarlett Córdova</h3>
              <p class="final__meta">{{ labelOf('objetivo') }} · {{ months }} {{ months === 1 ? 'mes' : 'meses' }} · Válida hasta el {{ finalValid }}</p>
            </div>
            <button type="button" class="pill final__dl" @click="printQuote"><i class="fa-solid fa-download" aria-hidden="true"></i> Descargar PDF</button>
          </header>

          <table class="final__table">
            <caption class="sr-only">Detalle de la cotización</caption>
            <thead><tr><th scope="col">Pieza</th><th scope="col">Cantidad</th></tr></thead>
            <tbody>
              <tr v-for="l in finalQuote.lineas" :key="l.clave">
                <th scope="row">{{ l.nombre }} en {{ l.red }}</th>
                <td>{{ l.cantidad }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr v-for="d in finalQuote.descuentos" :key="d.clave" class="final__off">
                <th scope="row">{{ d.titulo }}<small>{{ d.porque }}</small></th>
                <td>−{{ off(d.pct) }}</td>
              </tr>
              <tr v-if="finalQuote.rango" class="final__total"><th scope="row">Inversión aproximada</th><td>{{ usdRange(finalQuote.rango) }}</td></tr>
            </tfoot>
          </table>
          <p class="final__exact"><i class="fa-solid fa-lock" aria-hidden="true"></i> El precio exacto te lo damos en la reunión con Scarlett, con las fechas ya confirmadas.</p>

          <ul class="final__facts">
            <li v-if="target.views"><strong>~{{ c(target.views) }}</strong> reproducciones estimadas{{ target.igViews && target.ttViews ? ` (~${c(target.igViews)} en Instagram y ~${c(target.ttViews)} en TikTok)` : target.ttViews ? ' en TikTok' : ' en Instagram' }}</li>
            <li v-if="perView"><strong>~{{ usd2(perView) }}</strong> por reproducción, en un contenido que su comunidad pide, guarda y comparte</li>
            <li><strong>48 h</strong> para que el equipo de Scarlett te escriba a {{ sentEmail }}</li>
          </ul>
          <p v-if="booked" class="booked" role="status"><i class="fa-solid fa-calendar-check" aria-hidden="true"></i> <span><strong>¡Listo! Tu reunión con Scarlett quedó agendada.</strong> Te llega la confirmación a {{ sentEmail }}. Su equipo ya tiene tu propuesta para preparar la llamada.</span></p>
          <section v-else-if="canBook" class="book" aria-labelledby="book-title">
            <p class="eyebrow">Siguiente paso</p>
            <h4 id="book-title">Tu propuesta califica: agenda tu llamada con Scarlett</h4>
            <p class="book__lead">Elige el día y la hora; tus datos ya están puestos. En la videollamada cerramos fechas y el precio exacto.</p>
            <!-- Sin form_embed.js: ese script oculta el iframe hasta que el widget le avisa, y a veces nunca lo muestra -->
            <iframe :src="bookSrc" title="Calendario para agendar con Scarlett Córdova" allow="payment" :style="bookH ? { blockSize: `${bookH}px` } : undefined"></iframe>
          </section>
          <p v-else class="final__next"><i class="fa-solid fa-envelope-open-text" aria-hidden="true"></i> El equipo de Scarlett revisa tu propuesta y te escribe en 48 horas con los siguientes pasos.</p>

          <p class="final__commit"><i class="fa-solid fa-calendar-check" aria-hidden="true"></i> Esta propuesta aparta tiempo en la agenda de Scarlett hasta el {{ finalValid }}. Si tu marca confirma en ese plazo, la mantenemos tal cual; después, priorizamos a las marcas que ya confirmaron.</p>
          <p class="final__print">Scarlett Córdova · @scarlettcordova9 · scarlettcordova.com/media-kit</p>
          <p class="final__note">Rango aproximado en USD, sin impuestos y sujeto a disponibilidad de fechas; el precio final se confirma en la reunión. Reproducciones estimadas con la mediana real de sus reels para marcas y, en TikTok e historias, con el piso de sus promedios (50 y 30 mil vistas); no es una garantía de resultados.</p>
        </article>

        <div v-else class="offer__wrap mk-reveal">
          <button type="button" class="offer__start" @click="openSheet">
            <span><strong>Arma tu campaña</strong> 4 pasos · mira en vivo cuánta gente verá tu marca</span>
            <span class="offer__start-cta">Empezar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          </button>
          <form ref="formEl" class="offer__form" :class="{ 'is-sheet': sheet }" :role="sheet ? 'dialog' : undefined" :aria-modal="sheet ? 'true' : undefined" :aria-label="sheet ? 'Arma tu campaña con Scarlett' : undefined" @keydown.esc="sheet && closeSheet()" @submit.prevent="sendOffer" @blur.capture="syncInvalid" @input="onFormInput" @invalid.capture="syncInvalid">
            <div v-if="sheet" class="sheet-top">
              <div class="sheet-top__row">
                <p class="eyebrow">Tu campaña con Scarlett</p>
                <button type="button" class="sheet-top__close" aria-label="Cerrar" @click="closeSheet"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
              </div>
              <p class="sheet-top__nums" aria-live="polite">
                <span><strong>{{ c(Math.round(shown.views)) }}</strong>reproducciones</span>
                <span><strong>{{ c(Math.round(shown.reach)) }}</strong>personas</span>
                <span v-if="totalOff > 0.001" class="sheet-top__off">−{{ off(totalOff) }}</span>
              </p>
              <p v-if="precal?.rango && step >= 1" class="sheet-top__range">Inversión aprox. <strong>{{ usdRange(precal.rango) }}</strong><template v-if="perView"> · ~{{ usd2(perView) }} por reproducción</template>
              </p>
            </div>
            <ol class="steps" aria-label="Pasos">
              <li v-for="(name, i) in STEPS" :key="name" :class="{ 'is-on': i === step, 'is-done': i < step }" :aria-current="i === step ? 'step' : undefined">
                <span>{{ i + 1 }}</span>{{ name }}
              </li>
            </ol>
            <div class="steps__bar" aria-hidden="true"><span :style="{ inlineSize: `${((step + 1) / STEPS.length) * 100}%` }"></span></div>

            <template v-for="(group, gi) in [STEP1]" :key="gi">
              <div v-show="step === gi" :data-step="gi" class="step">
                <fieldset v-for="(c, name) in group" :key="name" class="tiles">
                  <legend>{{ c.label }}</legend>
                  <label v-for="[value, text, hint, icon] in c.options" :key="value" class="tile">
                    <input v-model="pick[name]" type="radio" :name="name" :value="value" required @change="choose(name)" />
                    <span class="tile__box">
                      <i :class="['fa-solid', icon]" aria-hidden="true"></i>
                      <strong>{{ text }}</strong>
                      <small>{{ hint }}</small>
                    </span>
                  </label>
                </fieldset>
              </div>
            </template>

            <div v-show="step === 1" data-step="1" class="step">
              <fieldset class="builder">
                <legend>Arma tu paquete</legend>
                <p class="builder__hint">Sube o baja las piezas y mira al instante tu alcance y tu descuento.</p>
                <ul class="builder__list">
                  <li v-for="r in RATES" :key="r.key" :class="{ 'is-on': qty[r.key] > 0 }">
                    <i :class="r.icon" aria-hidden="true"></i>
                    <span class="builder__name"><strong>{{ r.label }}</strong><small>{{ r.where }}</small></span>
                    <span class="stepper" role="group" :aria-label="`${r.label} en ${r.where}`">
                      <button type="button" :disabled="!qty[r.key]" :aria-label="`Quitar un ${r.label.toLowerCase()}`" @click="bump(r.key, -1)"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
                      <output :key="qty[r.key]" aria-live="polite">{{ qty[r.key] }}</output>
                      <button type="button" :disabled="qty[r.key] >= 20" :aria-label="`Agregar un ${r.label.toLowerCase()}`" @click="bump(r.key, 1)"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
                    </span>
                  </li>
                </ul>
              </fieldset>

              <fieldset class="chips">
                <legend>¿Por cuánto tiempo? <span class="opt">(las piezas se repiten cada mes)</span></legend>
                <label v-for="[m, text] in MONTHS" :key="m" class="chip">
                  <input v-model="months" type="radio" name="meses" :value="m" />
                  <span>{{ text }}</span>
                </label>
              </fieldset>

              <div class="level" :class="`level--${level.current.name.toLowerCase()}`">
                <i :class="['fa-solid', level.current.icon]" aria-hidden="true"></i>
                <div>
                  <p>Nivel <strong>{{ level.current.name }}</strong> · {{ totalPieces }} {{ totalPieces === 1 ? 'pieza' : 'piezas' }}</p>
                  <div class="level__bar" aria-hidden="true"><span :style="{ inlineSize: `${level.progress * 100}%` }"></span></div>
                  <small v-if="level.next">Te {{ level.missing === 1 ? 'falta 1 pieza' : `faltan ${level.missing} piezas` }} para nivel {{ level.next.name }}</small>
                  <small v-else>Nivel máximo: presencia constante con su comunidad</small>
                  <p v-if="totalOff > 0.001" class="level__off"><i class="fa-solid fa-tag" aria-hidden="true"></i> Tu paquete ya tiene <strong>{{ off(totalOff) }} de descuento</strong></p>
                  <small v-if="nextDeal" class="level__deal">{{ nextDeal }}</small>
                </div>
              </div>
              <p v-if="pkgError" class="offer__error" role="alert">{{ pkgError }}</p>
            </div>

            <div v-show="step === 2" data-step="2" class="step">
              <fieldset class="chips budget">
                <legend>¿Tu marca cuenta con este presupuesto?</legend>
                <p class="budget__range">
                  <span>Inversión aproximada de tu paquete</span>
                  <strong>{{ precal?.rango ? usdRange(precal.rango) : 'Calculando…' }}</strong>
                  <small v-if="perView">~{{ c(Math.round(target.views)) }} reproducciones · <b>~{{ usd2(perView) }} por reproducción</b></small>
                </p>
                <label v-for="[value, text] in FONDOS" :key="value" class="chip">
                  <input v-model="pick.fondos" type="radio" name="fondos" :value="value" required />
                  <span>{{ text }}</span>
                </label>
                <p class="budget__honest">Respóndelo con sinceridad: así Scarlett llega a la reunión con la propuesta correcta. Si aún no, ajusta el paquete en el paso anterior o envíala igual y la conversamos.</p>
              </fieldset>
              <fieldset v-for="(c, name) in STEP3" :key="name" class="chips">
                <legend>{{ c.label }}</legend>
                <label v-for="[value, text] in c.options" :key="value" class="chip">
                  <input v-model="pick[name]" type="radio" :name="name" :value="value" required />
                  <span>{{ text }}</span>
                </label>
              </fieldset>
            </div>

            <div v-show="step === 3" data-step="3" class="step">
              <div class="offer__grid">
                <div class="field">
                  <label for="of-marca">Marca</label>
                  <input id="of-marca" name="marca" required maxlength="120" autocomplete="organization" />
                  <p class="field__err"><span role="img" aria-label="Error">!</span> Escribe el nombre de la marca.</p>
                </div>
                <div class="field">
                  <label for="of-sitio">Web o Instagram de la marca <span class="opt">(opcional)</span></label>
                  <input id="of-sitio" name="sitio" maxlength="200" placeholder="@tumarca o tumarca.com" />
                </div>
                <div class="field">
                  <label for="of-nombre">Tu nombre</label>
                  <input id="of-nombre" name="nombre" required maxlength="120" autocomplete="name" />
                  <p class="field__err"><span role="img" aria-label="Error">!</span> Escribe tu nombre.</p>
                </div>
                <div class="field">
                  <label for="of-cargo">Tu cargo <span class="opt">(opcional)</span></label>
                  <input id="of-cargo" name="cargo" maxlength="120" autocomplete="organization-title" />
                </div>
                <div class="field">
                  <label for="of-correo">Correo de trabajo</label>
                  <input id="of-correo" name="correo" type="email" required maxlength="160" autocomplete="email" />
                  <p class="field__err"><span role="img" aria-label="Error">!</span> Escribe un correo como nombre@tumarca.com.</p>
                </div>
                <div class="field">
                  <label for="of-wa">WhatsApp <span class="opt">(opcional)</span></label>
                  <input id="of-wa" name="whatsapp" type="tel" maxlength="30" autocomplete="tel" />
                </div>
              </div>
              <div class="field">
                <label for="of-msg">¿Algo más que debamos saber? <span class="opt">(opcional)</span></label>
                <textarea id="of-msg" name="mensaje" rows="3" maxlength="1400" placeholder="Producto, fechas, ideas que ya tengas…"></textarea>
              </div>
              <div class="offer__trap" aria-hidden="true">
                <label for="of-web">No llenes este campo</label>
                <input id="of-web" name="empresa_web" tabindex="-1" autocomplete="off" />
              </div>
            </div>

            <p v-if="step === STEPS.length - 1" class="offer__commit"><i class="fa-solid fa-handshake" aria-hidden="true"></i> Scarlett trabaja con pocas marcas a la vez y aparta tiempo para cada cotización. Pídela cuando tu marca esté lista para avanzar: priorizamos a quienes confirman dentro del plazo.</p>
            <div v-if="step === STEPS.length - 1" aria-live="polite">
            <Transition name="case" mode="out-in">
              <p v-if="precal?.agendar" key="ok2" class="qual qual--ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Tu propuesta califica para agendar directo con Scarlett</p>
              <ul v-else-if="precal?.pistas.length" key="tips2" class="qual qual--tip">
                <li v-for="t in precal.pistas.slice(0, 1)" :key="t"><i class="fa-solid fa-calendar-plus" aria-hidden="true"></i> {{ t }}</li>
              </ul>
            </Transition>
            </div>
            <p v-if="step === STEPS.length - 1" class="offer__legal">
              Guardamos lo que vas escribiendo para poder contactarte aunque no termines. Al enviar aceptas que el equipo de Scarlett use estos datos para responder tu propuesta, según la
              <RouterLink :to="{ name: 'privacy-policy' }" target="_blank">política de privacidad</RouterLink> y los
              <RouterLink :to="{ name: 'terms' }" target="_blank">términos</RouterLink>.
            </p>
            <p v-if="offerState === 'error'" class="offer__error" role="alert">{{ offerError }}</p>

            <div class="offer__nav">
              <button v-if="step > 0" type="button" class="ghost" @click="back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Atrás</button>
              <button v-if="step < STEPS.length - 1" type="button" class="pill" @click="next">Siguiente <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
              <button v-else class="pill" type="submit" :disabled="offerState === 'sending'">
                {{ offerState === 'sending' ? 'Preparando tu cotización…' : 'Ver mi cotización' }} <i class="fa-solid fa-file-invoice-dollar" aria-hidden="true"></i>
              </button>
            </div>

          </form>

          <aside class="plan-col" aria-labelledby="plan-title">
          <div class="plan">
            <div class="plan__head">
              <p id="plan-title" class="eyebrow">Tu campaña con Scarlett</p>
              <span v-if="data" class="plan__live"><span class="dot" aria-hidden="true"></span>En vivo</span>
            </div>
            <div aria-live="polite">
            <Transition name="case" mode="out-in">
              <p v-if="precal?.agendar" key="ok" class="qual qual--ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Tu propuesta califica para agendar directo con Scarlett</p>
              <ul v-else-if="precal?.pistas.length" key="tips" class="qual qual--tip">
                <li v-for="t in precal.pistas.slice(0, 1)" :key="t"><i class="fa-solid fa-calendar-plus" aria-hidden="true"></i> {{ t }}</li>
              </ul>
            </Transition>
            </div>

            <div class="quote">
              <p class="quote__label">Tu paquete</p>
              <ul class="quote__lines">
                <li v-for="l in quoteLines" :key="l.text"><span>{{ l.text }}</span></li>
                <li v-if="!quoteLines.length"><span>Aún no agregas piezas</span></li>
              </ul>
              <ul v-if="discounts.length" class="deals">
                <li v-for="d in discounts" :key="d.key" :title="d.why"><strong>−{{ off(d.pct) }}</strong><span>{{ d.title }}</span></li>
              </ul>
              <p v-if="precal?.rango" class="quote__range"><span>Inversión aprox.</span><strong>{{ usdRange(precal.rango) }}</strong></p>
              <p v-if="perView" class="quote__value">~{{ usd2(perView) }} por reproducción</p>
              <p class="quote__sub"><i class="fa-solid fa-lock" aria-hidden="true"></i> Precio exacto en la reunión con Scarlett.</p>
            </div>

            <p class="plan__big">
              <strong>~{{ c(Math.round(shown.views)) }}</strong>
              <span>reproducciones estimadas{{ qty.reel || qty.tiktok || qty.story ? '' : ' · agrega un reel, una historia o un video de TikTok para verlas' }}</span>
            </p>
            <p v-if="(qty.reel || qty.story) && qty.tiktok" class="plan__tt"><i class="fa-brands fa-instagram" aria-hidden="true"></i> ~{{ c(Math.round(shown.igViews)) }} en Instagram · <i class="fa-brands fa-tiktok" aria-hidden="true"></i> ~{{ c(Math.round(shown.ttViews)) }} en TikTok</p>

            <ul class="kpis">
              <li v-for="k in KPIS" :key="k.key" :class="{ 'is-focus': focus?.metric === k.key }">
                <span v-if="focus?.metric === k.key" class="kpis__tag">{{ focus.tag }}</span>
                <strong>~{{ c(Math.round(k.value)) }}</strong>
                <span>{{ k.label }}</span>
              </li>
            </ul>

            <Transition name="case" mode="out-in">
              <a :key="realCase.r.code" class="case" :href="`https://www.instagram.com/reel/${realCase.r.code}/`" target="_blank" rel="noopener">
                <img :src="reelSrc(realCase.r.code).cover" alt="" width="54" height="96" loading="lazy" />
                <span class="case__body">
                  <small>Caso real{{ pick.objetivo ? ` para “${labelOf('objetivo')}”` : '' }}</small>
                  <strong>
                    <img v-for="h in realCase.r.logos.slice(0, 1)" :key="h" :src="logo(h)" alt="" width="20" height="20" />
                    {{ realCase.r.brand }}
                  </strong>
                  <span>{{ realCase.facts }}</span>
                </span>
                <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
              </a>
            </Transition>


            <p class="plan__note">Estimado con la mediana real de sus 12 reels para marcas{{ data ? ` (${ago})` : '' }}; TikTok 50 mil e historias 30 mil vistas, el piso de sus promedios.</p>
          </div>
          </aside>
        </div>

        <a v-if="offerState !== 'done'" class="ghost offer__ig" href="https://ig.me/m/scarlettcordova9" target="_blank" rel="noopener">
          <i class="fa-brands fa-instagram" aria-hidden="true"></i> ¿Prefieres escribirle por Instagram?
        </a>

        <div class="offer__social">
          <a class="ghost" :href="INSTAGRAM_URL" target="_blank" rel="noopener">@scarlettcordova9</a>
          <a class="ghost" :href="TIKTOK_URL" target="_blank" rel="noopener"><i class="fa-brands fa-tiktok" aria-hidden="true"></i> TikTok</a>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
$night: #05070a;
$serif: 'Fraunces', Georgia, serif;

.mk {
  overflow-x: clip;
  background: $night;
  color: $lpb-crema;
  min-block-size: 100svh;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: $lpb-aqua;
  margin: 0 0 0.75rem;
}

.mk__bar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.9rem clamp(1rem, 4vw, 2.5rem);
  background: rgba($night, 0.72);
  backdrop-filter: blur(14px);
  border-block-end: 1px solid rgba($lpb-crema, 0.06);

  @media (max-width: 480px) {
    gap: 0.45rem;
    padding-inline: 0.85rem;
  }
}

.mk__brand {
  display: flex;
  gap: 0.65rem;
  align-items: center;
  color: $lpb-crema;
  text-decoration: none;
  margin-inline-end: auto;
  white-space: nowrap;
  min-inline-size: 0;
}

.mk__id { display: flex; flex-direction: column; gap: 0.1rem; min-inline-size: 0; }

.mk__avatar {
  flex-shrink: 0;
  inline-size: 2.25rem;
  block-size: 2.25rem;
  border-radius: 50%;
  object-fit: cover;
  padding: 2px;
  background: conic-gradient(from 140deg, $lpb-aqua, $lpb-celeste, #f4b8c8, $lpb-aqua);
}

.mk__name {
  font-family: $serif;
  font-size: 1.1rem;
  line-height: 1.1;

  i { font-size: 0.7rem; color: $lpb-aqua; margin-inline-start: 0.3rem; vertical-align: 0.15em; }
}

.mk__tag {
  font-size: 0.62rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba($lpb-crema, 0.55);
}

.mk__reach {
  margin: 0;
  font-size: 0.74rem;
  color: rgba($lpb-crema, 0.7);
  white-space: nowrap;

  strong { font-family: $serif; font-weight: 400; font-size: 1.05rem; color: $lpb-crema; margin-inline-end: 0.15rem; }
  span { display: inline-flex; gap: 0.45rem; margin-inline-start: 0.45rem; color: $lpb-aqua; vertical-align: -0.05em; }

  @media (max-width: 900px) { display: none; }
}

.mk__dot {
  display: none;
  inline-size: 0.4rem;
  block-size: 0.4rem;
  margin-inline-end: 0.35rem;
  border-radius: 50%;
  background: #3ee08f;
  vertical-align: 0.1em;
}

// Celular: avatar + nombre con "● Media kit 2026" debajo; el aviso "en vivo" vive ahí y no como pastilla aparte
@media (max-width: 520px) {
  .mk__bar { gap: 0.5rem; padding-block: 0.7rem; }
  .mk__brand { gap: 0.55rem; }
  .mk__avatar { inline-size: 2.1rem; block-size: 2.1rem; }
  .mk__name { font-size: 1rem; overflow: hidden; text-overflow: ellipsis; i { display: none; } }
  .mk__tag { font-size: 0.56rem; letter-spacing: 0.16em; }
  .mk__dot { display: inline-block; }
  .mk__bar .live { display: none; }
  .mk__cta { padding: 0.5rem 0.85rem; font-size: 0.78rem; }
  .mk__pause { inline-size: 2.1rem; block-size: 2.1rem; padding: 0; justify-content: center; flex-shrink: 0; }
}

// Barra de progreso de lectura: solo decorativa, sin respaldo para navegadores sin scroll-driven animations
.mk__progress {
  position: absolute;
  inset: auto 0 -1px;
  block-size: 2px;
  background: linear-gradient(90deg, $lpb-aqua, $lpb-celeste, #f4b8c8);
  transform: scaleX(0);
  transform-origin: 0 50%;
}


.live {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  padding: 0.35rem 0.75rem;
  border: 1px solid rgba($lpb-crema, 0.18);
  border-radius: 999px;
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  white-space: nowrap;
  color: rgba($lpb-crema, 0.75);

  &__dot {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: 50%;
    background: rgba($lpb-crema, 0.4);
  }

  &--on {
    color: $lpb-crema;
    border-color: rgba($lpb-aqua, 0.5);
    text-transform: uppercase;

    .live__dot {
      background: #3ee08f;
      box-shadow: 0 0 0 0 rgba(#3ee08f, 0.6);

      @media (prefers-reduced-motion: no-preference) {
        animation: pulse 1.8s ease-out infinite;
      }
    }
  }
}

@keyframes pulse {
  to { box-shadow: 0 0 0 0.55rem rgba(#3ee08f, 0); }
}

.mk__pause {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid rgba($lpb-crema, 0.18);
  border-radius: 999px;
  background: none;
  color: rgba($lpb-crema, 0.75);
  font: inherit;
  font-size: 0.72rem;
  cursor: pointer;

  &:hover { color: $lpb-crema; }

  @media (max-width: 520px) {
    font-size: 0;
    gap: 0;
    i { font-size: 0.72rem; }
  }
}

.stage {
  position: relative;
  block-size: 100svh;
  overflow: hidden;

  &__canvas {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    display: block;
  }

  &__intro {
    --o: 1;
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 1.5rem;
    opacity: var(--o);
    transform: scale(calc(0.92 + var(--o) * 0.08));
    pointer-events: none;
    text-shadow: 0 2px 30px rgba($night, 0.9);
    background: radial-gradient(ellipse 60% 45% at center, rgba($night, 0.78), rgba($night, 0));

    h1 {
      font-family: $serif;
      font-weight: 400;
      font-size: clamp(3.2rem, 13vw, 9rem);
      line-height: 0.92;
      letter-spacing: -0.02em;
      margin: 0;
    }
  }

  &__sub {
    margin: 1.1rem 0 0;
    color: rgba($lpb-crema, 0.75);
    font-size: clamp(0.9rem, 2.4vw, 1.05rem);
  }

  &__count {
    margin: 0.5rem 0 0;
    color: rgba($lpb-crema, 0.75);
    strong { color: $lpb-aqua; font-weight: 700; }
  }

  &__hint {
    position: absolute;
    inset-block-end: 2rem;
    margin: 0;
    font-size: 0.75rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba($lpb-crema, 0.6);

    i {
      @media (prefers-reduced-motion: no-preference) {
        animation: nudge 1.6s ease-in-out infinite;
      }
    }
  }
}

@keyframes nudge {
  50% { translate: 0 4px; }
}

.reel {
  --o: 0;
  position: absolute;
  inset-inline: clamp(1.25rem, 6vw, 5rem) auto;
  inset-block-end: clamp(1.5rem, 12vh, 7rem);
  max-inline-size: min(26rem, 44vw);
  opacity: var(--o);
  translate: 0 calc((1 - var(--o)) * 1.25rem);
  pointer-events: none;
  text-shadow: 0 2px 24px rgba($night, 0.95);

  &__logos {
    display: flex;
    margin-block-end: 0.75rem;

    img {
      inline-size: 2.75rem;
      block-size: 2.75rem;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid $night;
      box-shadow: 0 0 0 1px rgba($lpb-aqua, 0.5);
      & + img { margin-inline-start: -0.65rem; }
    }

    @media (max-aspect-ratio: 1/1) { margin-block-end: 0.5rem; img { inline-size: 2.2rem; block-size: 2.2rem; } }
  }

  &__n {
    margin: 0 0 0.6rem;
    font-size: 0.72rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: $lpb-aqua;
  }

  &__brand {
    font-family: $serif;
    font-weight: 400;
    font-size: clamp(2.2rem, 5.5vw, 4.4rem);
    line-height: 0.98;
    margin: 0;
  }

  &__line {
    margin: 0.75rem 0 0;
    color: rgba($lpb-crema, 0.78);
    line-height: 1.5;
  }

  &__stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.4rem;
    margin: 1.1rem 0 0;

    dt {
      font-size: 0.68rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba($lpb-crema, 0.55);
    }

    dd {
      margin: 0.15rem 0 0;
      font-family: $serif;
      font-size: 1.5rem;
    }
  }

  &__link {
    display: inline-flex;
    gap: 0.45rem;
    align-items: center;
    margin-block-start: 1rem;
    color: $lpb-aqua;
    font-size: 0.85rem;
    font-weight: 600;
    text-decoration: none;
    pointer-events: auto;

    &:hover { text-decoration: underline; }
  }

  // En vertical el reel va arriba y el texto abajo, a lo ancho
  @media (max-aspect-ratio: 1/1) {
    inset-inline: 1.25rem;
    inset-block-end: 1.25rem;
    max-inline-size: none;

    &__brand { font-size: clamp(1.9rem, 8.5vw, 2.8rem); }
    &__line { font-size: 0.9rem; margin-block-start: 0.4rem; }
    &__stats { margin-block-start: 0.6rem; dd { font-size: 1.2rem; } }
    &__link { margin-block-start: 0.5rem; }
  }
}

.still {
  padding: 7rem clamp(1.25rem, 5vw, 4rem) 3rem;
  text-align: center;

  h1 {
    font-family: $serif;
    font-weight: 400;
    font-size: clamp(2.8rem, 9vw, 6rem);
    margin: 0;
  }

  &__grid {
    list-style: none;
    padding: 0;
    margin: 2.5rem auto 0;
    max-inline-size: 72rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;

    li { flex: 0 1 calc((100% - 3rem) / 4); min-inline-size: 9.5rem; }
    a { color: inherit; text-decoration: none; display: block; text-align: start; }
    img { inline-size: 100%; block-size: auto; aspect-ratio: 9 / 16; object-fit: cover; border-radius: 0.75rem; }
    strong { display: block; margin-block-start: 0.5rem; font-family: $serif; font-weight: 400; font-size: 1.15rem; }
    span { font-size: 0.78rem; color: rgba($lpb-crema, 0.65); }
  }
}

.band {
  padding: clamp(4rem, 10vw, 7rem) clamp(1.25rem, 5vw, 4rem);
  max-inline-size: 72rem;
  margin-inline: auto;
  border-block-start: 1px solid rgba($lpb-crema, 0.08);

  h2 {
    font-family: $serif;
    font-weight: 400;
    font-size: clamp(2rem, 5.5vw, 3.6rem);
    line-height: 1.02;
    margin: 0;
    max-inline-size: 18ch;
  }
}

.lead {
  margin: 1.25rem 0 0;
  max-inline-size: 38rem;
  color: rgba($lpb-crema, 0.75);
  font-size: clamp(1rem, 2.4vw, 1.15rem);
  line-height: 1.6;
}

.stats {
  list-style: none;
  padding: 0;
  margin: 2.5rem 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 1px;
  background: rgba($lpb-crema, 0.1);
  border: 1px solid rgba($lpb-crema, 0.1);
  border-radius: 1rem;
  overflow: hidden;
}

.stat {
  position: relative;
  flex: 1 1 14rem;
  padding: 1.5rem 1.25rem;
  background: $night;

  strong {
    display: block;
    font-family: $serif;
    font-weight: 400;
    font-size: clamp(2.2rem, 6vw, 3.2rem);
    line-height: 1;
    color: $lpb-crema;
  }

  span {
    display: block;
    margin-block-start: 0.5rem;
    font-size: 0.8rem;
    color: rgba($lpb-crema, 0.6);
  }

  &__live {
    position: absolute;
    inset-block-start: 1rem;
    inset-inline-end: 1rem;
    font-style: normal;
    font-size: 0.62rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #3ee08f;
  }
}

.buy {
  &__stats .stat span { max-inline-size: 26ch; }

  &__feed { margin-block-start: 2.25rem; }

  &__feed-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0 1rem;
    font-size: 0.72rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba($lpb-crema, 0.6);

    .dot { inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: #3ee08f; }
  }

  &__quotes {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;

    li {
      flex: 1 1 15rem;
      max-inline-size: 22rem;
      padding: 0.85rem 1rem 0.95rem;
      border-radius: 1.25rem 1.25rem 1.25rem 0.35rem;
      background: rgba($lpb-crema, 0.06);
      border: 1px solid rgba($lpb-crema, 0.1);
    }

    p { margin: 0.45rem 0 0; font-family: $serif; font-size: 1.15rem; line-height: 1.3; color: $lpb-crema; }
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.72rem;
    color: $lpb-aqua;
    text-decoration: none;

    img { border-radius: 50%; background: #fff; }
    &:hover { text-decoration: underline; }
  }

  &__note {
    margin: 1.5rem 0 0;
    font-size: 0.8rem;
    color: rgba($lpb-crema, 0.55);
    max-inline-size: 44rem;
    strong { color: $lpb-aqua; font-weight: 600; }
  }
}

.plan__intent {
  margin: 0.75rem 0 0;
  font-size: 0.8rem;
  line-height: 1.45;
  color: rgba($lpb-crema, 0.8);
  i { color: $lpb-aqua; margin-inline-end: 0.3rem; }
}

.aud {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem 3rem;
  margin-block-start: 2.5rem;

  &__col {
    flex: 1 1 15rem;

    h3 { font-size: 0.75rem; letter-spacing: 0.18em; text-transform: uppercase; color: $lpb-aqua; margin: 0 0 1rem; }
    ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; }
    li { display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; }
    li > span:first-child { flex: 0 0 6.5rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    b { flex: 0 0 3rem; text-align: end; font-weight: 600; }
  }

  &__bar {
    flex: 1;
    block-size: 0.4rem;
    border-radius: 999px;
    background: rgba($lpb-crema, 0.1);
    overflow: hidden;

    span { display: block; block-size: 100%; background: linear-gradient(90deg, $lpb-aqua, $lpb-celeste); border-radius: inherit; }
  }
}

.work-band {
  border-block-start: 1px solid rgba($lpb-crema, 0.08);
  padding-block-end: 2rem;

  &--grid { border: 0; padding-block-start: 2rem; }
}

.marquee {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);

  &__track {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: 1rem;
    inline-size: max-content;

    @media (prefers-reduced-motion: no-preference) {
      animation: marquee 48s linear infinite;
    }
  }

  &__row--rev &__track { animation-direction: reverse; }
  &:hover &__track,
  .mk--paused & &__track { animation-play-state: paused; }

  li {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 1.25rem 0.5rem 0.5rem;
    border: 1px solid rgba($lpb-crema, 0.1);
    border-radius: 999px;
    background: rgba($lpb-crema, 0.03);
    white-space: nowrap;
  }

  img { inline-size: 2.75rem; block-size: 2.75rem; border-radius: 50%; object-fit: cover; }
  span { font-family: $serif; font-size: 1.25rem; }
}

@keyframes marquee {
  to { translate: -50% 0; }
}

.work {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  &__card {
    flex: 1 1 calc((100% - 3rem) / 4);
    min-inline-size: 13rem;

    @media (max-width: 640px) {
      flex-basis: calc((100% - 1rem) / 2);
      min-inline-size: 0;
      .work__info { inset-inline: 0.7rem; inset-block-end: 0.7rem; strong { font-size: 1.1rem; } span { font-size: 0.7rem; } }
      .work__logos img { inline-size: 2rem; block-size: 2rem; }
    }

    a {
      position: relative;
      display: block;
      aspect-ratio: 9 / 14;
      border-radius: 1.1rem;
      overflow: hidden;
      color: $lpb-crema;
      text-decoration: none;
      outline-offset: 3px;
      isolation: isolate;
    }

    video {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      transition: scale 0.6s $ease-soft;
    }

    &:hover video,
    &:focus-within video { scale: 1.05; }

    a::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: inset 0 0 0 1px rgba($lpb-crema, 0.12);
      transition: box-shadow $dur-enter $ease-soft;
    }

    &:hover a::after,
    &:focus-within a::after { box-shadow: inset 0 0 0 2px $lpb-aqua; }
  }

  &__shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(rgba($night, 0.35), rgba($night, 0) 30%, rgba($night, 0) 50%, rgba($night, 0.92));
  }

  &__logos {
    position: absolute;
    inset-block-start: 0.85rem;
    inset-inline-start: 0.85rem;
    display: flex;

    img {
      inline-size: 2.5rem;
      block-size: 2.5rem;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid $night;
      & + img { margin-inline-start: -0.6rem; }
    }
  }

  &__info {
    position: absolute;
    inset-inline: 1rem;
    inset-block-end: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;

    strong { font-family: $serif; font-weight: 400; font-size: 1.45rem; line-height: 1.05; }
    span { font-size: 0.82rem; color: rgba($lpb-crema, 0.85); }
    small { font-size: 0.72rem; letter-spacing: 0.06em; color: $lpb-aqua; }
  }
}

.recent {
  list-style: none;
  padding: 0;
  margin: 2.5rem 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;

  li { flex: 1 1 calc((100% - 2.25rem) / 4); min-inline-size: 8rem; }
  a { position: relative; display: block; color: $lpb-crema; text-decoration: none; }
  img { inline-size: 100%; block-size: auto; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 0.6rem; display: block; }
  span { position: absolute; inset-block-end: 0.5rem; inset-inline-start: 0.6rem; font-size: 0.8rem; text-shadow: 0 1px 8px rgba(0, 0, 0, 0.8); }
}

.creds {
  list-style: none;
  padding: 0;
  margin: 2.5rem 0 1.75rem;
  display: flex;
  flex-direction: column;

  li {
    display: flex;
    align-items: baseline;
    gap: 1.25rem;
    padding: 1rem 0;
    border-block-end: 1px solid rgba($lpb-crema, 0.1);
    color: rgba($lpb-crema, 0.75);
  }

  b { flex: 0 0 7rem; font-family: $serif; font-weight: 400; font-size: 1.5rem; color: $lpb-aqua; }
}

.pill,
.ghost {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.85rem 1.4rem;
  border-radius: 999px;
  font-weight: 600;
  text-decoration: none;
  transition: background-color $dur-enter $ease-soft, color $dur-enter $ease-soft;
}

.pill {
  border: 0;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  background: $lpb-aqua;
  color: $lpb-cafe;
  &:hover { background: $lpb-celeste; }
}

.ghost {
  border: 1px solid rgba($lpb-crema, 0.25);
  color: $lpb-crema;
  &:hover { background: rgba($lpb-crema, 0.08); }
}

.mk__cta {
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  background: $lpb-aqua;
  color: $lpb-cafe;
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  transition: background-color $dur-enter $ease-soft, box-shadow $dur-enter $ease-soft;
  box-shadow: 0 0 0 0 rgba($lpb-aqua, 0);

  i { margin-inline-start: 0.3rem; font-size: 0.7rem; transition: transform $dur-enter $ease-soft; }

  &:hover { background: $lpb-celeste; box-shadow: 0 0 1.4rem rgba($lpb-aqua, 0.45); i { transform: translateX(3px); } }
}

.live__more {
  @media (max-width: 480px) { display: none; }
}

.offer {
  scroll-margin-block-start: 4rem;

  // El título recibe el foco al llegar con "Colaborar" (lectores de pantalla); sin anillo visible
  h2:focus { outline: none; }

  &__form {
    margin-block-start: 2.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
    max-inline-size: 46rem;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem;

    .field { flex: 1 1 18rem; }
  }

  &__trap {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  &__error {
    margin: 0;
    padding: 0.85rem 1rem;
    border-radius: 0.75rem;
    background: rgba(#ff6b6b, 0.12);
    color: #ffb4b4;
  }

  &__done {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    margin-block-start: 2.5rem;
    padding: 1.5rem;
    max-inline-size: 46rem;
    border: 1px solid rgba($lpb-aqua, 0.4);
    border-radius: 1rem;
    background: rgba($lpb-aqua, 0.08);

    i { font-size: 1.6rem; color: $lpb-aqua; }
    strong { font-family: $serif; font-weight: 400; font-size: 1.6rem; }
    p { margin: 0.35rem 0 0; color: rgba($lpb-crema, 0.75); }
  }

  &__social { margin-block-start: 2.5rem; }
}

.offer__wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-items: flex-start;
  margin-block-start: 2.5rem;
}

.offer__form { scroll-margin-block-start: 5.5rem; flex: 1 1 30rem; min-inline-size: 0; margin-block-start: 0; max-inline-size: none; }

.offer__nav {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;

  .ghost { background: none; font: inherit; font-weight: 600; cursor: pointer; margin-inline-end: auto; }
}

.offer__ig { margin-block-start: 1.75rem; display: inline-flex; }

.steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  gap: 0.5rem 1.25rem;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: rgba($lpb-crema, 0.45);

  li { display: flex; align-items: center; gap: 0.45rem; transition: color $dur-enter $ease-soft; }

  span {
    display: grid;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border-radius: 50%;
    border: 1px solid currentColor;
    font-size: 0.72rem;
    font-weight: 700;
  }

  .is-on { color: $lpb-crema; font-weight: 600; span { background: $lpb-aqua; border-color: $lpb-aqua; color: $lpb-cafe; } }
  .is-done { color: $lpb-aqua; }

  &__bar {
    block-size: 3px;
    margin-block-start: -0.75rem;
    border-radius: 999px;
    background: rgba($lpb-crema, 0.1);
    overflow: hidden;

    span {
      display: block;
      block-size: 100%;
      background: linear-gradient(90deg, $lpb-aqua, $lpb-celeste);
      transition: inline-size 0.5s $ease-soft;
    }
  }
}

.step {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;

  @media (prefers-reduced-motion: no-preference) {
    animation: step-in 0.45s $ease-soft;
  }
}

@keyframes step-in {
  from { opacity: 0; translate: 1.25rem 0; }
}

.tiles {
  margin: 0;
  padding: 0;
  border: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;

  legend { padding: 0; margin-block-end: 1rem; font-family: $serif; font-size: clamp(1.4rem, 3.5vw, 1.9rem); }
}

.tile {
  position: relative;
  flex: 1 1 10.5rem;
  cursor: pointer;

  input { position: absolute; opacity: 0; inset: 0; cursor: pointer; }

  &__box {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    block-size: 100%;
    padding: 1.1rem 1.1rem 1.2rem;
    border: 1px solid rgba($lpb-crema, 0.16);
    border-radius: 1rem;
    background: rgba($lpb-crema, 0.03);
    transition: border-color $dur-enter $ease-soft, background-color $dur-enter $ease-soft, translate $dur-enter $ease-soft;

    i { font-size: 1.25rem; color: $lpb-aqua; margin-block-end: 0.4rem; }
    strong { font-size: 0.98rem; }
    small { font-size: 0.8rem; color: rgba($lpb-crema, 0.55); }
  }

  &:hover .tile__box { border-color: rgba($lpb-aqua, 0.6); translate: 0 -2px; }
  input:checked + .tile__box { border-color: $lpb-aqua; background: rgba($lpb-aqua, 0.14); box-shadow: inset 0 0 0 1px $lpb-aqua; }
  input:focus-visible + .tile__box { outline: 2px solid $lpb-aqua; outline-offset: 2px; }
}

.plan-col {
  flex: 1 1 20rem;
  max-inline-size: 27rem;
  align-self: stretch;

  @media (max-width: 760px) { max-inline-size: none; }
}

.offer__start {
  display: none;

  @media (max-width: 760px) {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    inline-size: 100%;
    padding: 1rem 1rem 1rem 1.2rem;
    border: 1px solid rgba($lpb-aqua, 0.5);
    border-radius: 1.2rem;
    background: linear-gradient(135deg, rgba($lpb-aqua, 0.16), rgba($lpb-aqua, 0.04));
    color: rgba($lpb-crema, 0.75);
    font: inherit;
    font-size: 0.8rem;
    line-height: 1.4;
    text-align: start;
    cursor: pointer;

    strong { display: block; font-family: $serif; font-weight: 400; font-size: 1.35rem; color: $lpb-crema; }
  }

  &-cta {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.75rem 1rem;
    border-radius: 0.9rem;
    background: $lpb-aqua;
    color: $lpb-cafe;
    font-weight: 700;
  }
}

// La animación de entrada deja transform en el bloque: con la hoja abierta se anula para que position: fixed tape la pantalla
.offer__wrap:has(.is-sheet) { transform: none !important; opacity: 1 !important; }

// En celular el formulario solo se ve dentro de la hoja
@media (max-width: 760px) {
  .offer__form:not(.is-sheet) { display: none; }
}

.offer__form.is-sheet {
  position: fixed;
  inset: 0;
  z-index: 60;
  margin: 0;
  padding: 0 1.1rem;
  gap: 1.4rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: $night;

  .offer__nav {
    position: sticky;
    inset-block-end: 0;
    z-index: 2;
    margin-block-start: auto;
    margin-inline: -1.1rem;
    padding: 0.8rem 1.1rem max(0.8rem, env(safe-area-inset-bottom));
    background: rgba($night, 0.96);
    border-block-start: 1px solid rgba($lpb-crema, 0.1);

    .ghost { margin: 0; padding: 0.85rem 1.1rem; border-radius: 999px; border: 1px solid rgba($lpb-crema, 0.5); color: $lpb-crema; font-weight: 600; }
    .pill { flex: 1; justify-content: center; padding: 0.9rem 1rem; border-radius: 999px; font-size: 1rem; font-weight: 700; }
  }
}

.sheet-top {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
  margin-inline: -1.1rem;
  padding: max(0.8rem, env(safe-area-inset-top)) 1.1rem 0.9rem;
  background: rgba($night, 0.96);
  border-block-end: 1px solid rgba($lpb-aqua, 0.25);

  &__row { display: flex; align-items: center; justify-content: space-between; .eyebrow { margin: 0; } }

  &__close {
    inline-size: 2.4rem;
    block-size: 2.4rem;
    border-radius: 50%;
    border: 1px solid rgba($lpb-crema, 0.3);
    background: none;
    color: $lpb-crema;
    font-size: 1rem;
    cursor: pointer;
  }

  &__nums {
    display: flex;
    align-items: flex-end;
    gap: 1.2rem;
    margin: 0.4rem 0 0;
    font-size: 0.7rem;
    color: rgba($lpb-crema, 0.6);

    > span { display: flex; flex-direction: column; }
    strong { font-family: $serif; font-weight: 400; font-size: 1.9rem; line-height: 1; color: $lpb-crema; font-variant-numeric: tabular-nums; }
  }

  &__off { margin-inline-start: auto; align-self: center; padding: 0.25rem 0.6rem; border-radius: 999px; background: $lpb-aqua; color: $lpb-cafe; font-size: 0.8rem; font-weight: 700; }
}

.plan {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  padding: 1.3rem 1.4rem;

  // Sin scroll interno: se queda fijo al bajar solo en pantallas con alto suficiente para verlo entero
  @media (min-width: 761px) and (min-height: 640px) {
    position: sticky;
    inset-block-start: 5rem;
  }
  border: 1px solid rgba($lpb-aqua, 0.3);
  border-radius: 1.5rem;
  background:
    radial-gradient(130% 70% at 100% 0%, rgba($lpb-aqua, 0.18), rgba($lpb-aqua, 0) 60%),
    radial-gradient(90% 60% at 0% 100%, rgba($lpb-celeste, 0.08), rgba($lpb-celeste, 0) 60%),
    rgba($lpb-crema, 0.03);
  box-shadow: 0 30px 80px -40px rgba($lpb-aqua, 0.45);

  > * { flex-shrink: 0; }

  @media (max-width: 760px) {
    position: static;
    max-block-size: none;
    overflow: visible;
    max-inline-size: none;
    padding: 1.15rem;
    border-radius: 1.25rem;
  }

  .eyebrow { margin: 0; }

  &__head { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }

  &__live {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #6ee7a8;

    .dot {
      inline-size: 0.45rem;
      block-size: 0.45rem;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 0 0 0 rgba(#6ee7a8, 0.6);

      @media (prefers-reduced-motion: no-preference) { animation: live-pulse 2s infinite; }
    }
  }

  &__big {
    margin: 0;
    display: flex;
    flex-direction: column;

    strong {
      font-family: $serif;
      font-weight: 400;
      font-size: clamp(3rem, 6vw, 4.2rem);
      line-height: 0.95;
      font-variant-numeric: tabular-nums;
      background: linear-gradient(100deg, $lpb-crema 40%, $lpb-aqua);
      background-clip: text;
      color: transparent;
    }

    span { font-size: 0.9rem; color: rgba($lpb-crema, 0.75); margin-block-start: 0.3rem; }
  }

  &__pieces {
    margin: -0.4rem 0 0;
    align-self: flex-start;
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    background: rgba($lpb-aqua, 0.14);
    color: $lpb-aqua;
    font-size: 0.75rem;
    font-weight: 600;
  }

  &__note { margin: 0; font-size: 0.7rem; line-height: 1.5; color: rgba($lpb-crema, 0.45); }

  @media (max-width: 760px) {
    position: static;
    max-inline-size: none;
    padding: 1.2rem;
    .meter small { display: none; }
  }
}

.deals {
  list-style: none;
  margin: 0.6rem 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 0.8rem;

  li { display: flex; align-items: center; gap: 0.4rem; font-size: 0.74rem; line-height: 1.3; color: rgba($lpb-crema, 0.8); cursor: help; }
  strong { flex-shrink: 0; padding: 0.1rem 0.45rem; border-radius: 999px; background: $lpb-aqua; color: $lpb-cafe; font-size: 0.72rem; align-self: flex-start; }
  b { color: $lpb-crema; font-weight: 600; }
}

.offer__commit, .final__commit {
  margin: 0;
  display: flex;
  gap: 0.6rem;
  padding: 0.85rem 1rem;
  border-radius: 0.9rem;
  background: rgba($lpb-aqua, 0.08);
  font-size: 0.82rem;
  line-height: 1.5;
  color: rgba($lpb-crema, 0.8);

  i { color: $lpb-aqua; margin-block-start: 0.2rem; }
}

.final__commit { margin-block-start: 1.25rem; }
.qual {
  margin: 0;
  padding: 0.7rem 0.9rem;
  border-radius: 0.9rem;
  font-size: 0.82rem;
  line-height: 1.45;
  list-style: none;

  i { margin-inline-end: 0.35rem; }

  &--ok { background: rgba(#6ee7a8, 0.14); border: 1px solid rgba(#6ee7a8, 0.45); color: #c9f7dc; font-weight: 600; i { color: #6ee7a8; } }
  &--tip { display: flex; flex-direction: column; gap: 0.35rem; background: rgba($lpb-celeste, 0.08); border: 1px dashed rgba($lpb-celeste, 0.4); color: rgba($lpb-crema, 0.85); i { color: $lpb-celeste; } }
}

.offer__legal { margin: 0; font-size: 0.75rem; color: rgba($lpb-crema, 0.55); a { color: $lpb-aqua; } }
.final__next { margin: 1.25rem 0 0; font-size: 0.9rem; color: rgba($lpb-crema, 0.8); i { color: $lpb-aqua; margin-inline-end: 0.4rem; } }

.budget {
  &__range {
    flex-basis: 100%;
    display: flex; flex-direction: column; gap: 0.15rem;
    margin: 0 0 0.4rem; padding: 0.9rem 1rem; border-radius: 1rem;
    border: 1px solid rgba($lpb-aqua, 0.45); background: rgba($lpb-aqua, 0.07);
    span { font-size: 0.78rem; color: rgba($lpb-crema, 0.7); }
    strong { font-family: $serif; font-weight: 400; font-size: clamp(1.5rem, 5vw, 1.9rem); color: $lpb-crema; }
    small { font-size: 0.8rem; color: rgba($lpb-crema, 0.75); b { color: $lpb-aqua; font-weight: 600; } }
  }
  &__honest { flex-basis: 100%; margin: 0.5rem 0 0; font-size: 0.78rem; color: rgba($lpb-crema, 0.6); }
}
.quote__range { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; margin: 0.6rem 0 0; span { font-size: 0.78rem; color: rgba($lpb-crema, 0.65); } strong { font-family: $serif; font-weight: 400; font-size: 1.25rem; } }
.quote__value { margin: 0.1rem 0 0; font-size: 0.78rem; color: $lpb-aqua; text-align: end; }
.sheet-top__range { margin: 0.35rem 0 0; font-size: 0.78rem; color: rgba($lpb-crema, 0.7); strong { color: $lpb-crema; } }
.final__exact { margin: 0.75rem 0 0; font-size: 0.85rem; color: rgba($lpb-crema, 0.75); i { color: $lpb-aqua; margin-inline-end: 0.35rem; } }
.booked {
  display: flex; gap: 0.75rem; align-items: flex-start;
  margin: 1.75rem 0 0; padding: 1.1rem 1.25rem; border-radius: 1.25rem;
  background: rgba(#6ee7a8, 0.12); border: 1px solid rgba(#6ee7a8, 0.5); color: #dffbe9;
  i { font-size: 1.4rem; color: #6ee7a8; margin-block-start: 0.1rem; }
  strong { display: block; color: #fff; }
}

// En celular el calendario necesita ~320 px: la tarjeta deja de tener marco para darle todo el ancho
@media (max-width: 640px) {
  .final { padding-inline: 0.9rem; }
  .final .book { padding-inline: 0; border: 0; background: none; }
}

.book {
  margin-block-start: 1.75rem;
  padding: clamp(1rem, 3vw, 1.5rem);
  border-radius: 1.25rem;
  border: 1px solid rgba($lpb-aqua, 0.5);
  background: rgba($lpb-aqua, 0.06);

  .eyebrow { margin: 0; }
  h4 { margin: 0.35rem 0 0; font-family: $serif; font-weight: 400; font-size: clamp(1.3rem, 3vw, 1.7rem); }
  &__lead { margin: 0.5rem 0 1rem; font-size: 0.9rem; color: rgba($lpb-crema, 0.75); }

  iframe {
    display: block;
    inline-size: 100%;
    block-size: 48rem;

    @media (max-width: 640px) { block-size: 56rem; }
    border: 0;
    border-radius: 1rem;
    background: #fff;
    overflow: hidden;
  }
}
.final__print { display: none; margin: 1.5rem 0 0; padding-block-start: 0.8rem; border-block-start: 1px solid rgba($lpb-cafe, 0.15); font-size: 0.75rem; letter-spacing: 0.04em; }

.level__off { margin-block-start: 0.6rem; font-size: 0.88rem; i { color: $lpb-aqua; margin-inline-end: 0.3rem; } strong { color: $lpb-crema; } }
.level__deal { color: $lpb-aqua !important; }

.final {
  scroll-margin-block-start: 5.5rem;
  margin-block-start: 2.5rem;
  max-inline-size: 52rem;
  padding: clamp(1.25rem, 4vw, 2.5rem);
  border: 1px solid rgba($lpb-aqua, 0.35);
  border-radius: 1.5rem;
  background: radial-gradient(120% 60% at 100% 0%, rgba($lpb-aqua, 0.14), rgba($lpb-aqua, 0) 60%), rgba($lpb-crema, 0.03);

  @media (prefers-reduced-motion: no-preference) { animation: step-in 0.5s $ease-soft; }

  &__head {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-start;
    justify-content: space-between;

    h3 { margin: 0.3rem 0 0; font-family: $serif; font-weight: 400; font-size: clamp(1.6rem, 4vw, 2.2rem); }
  }

  &__meta { margin: 0.4rem 0 0; font-size: 0.85rem; color: rgba($lpb-crema, 0.6); }

  &__table {
    inline-size: 100%;
    margin-block-start: 1.75rem;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;

    th, td { padding: 0.7rem 0.5rem; text-align: end; font-weight: 400; border-block-end: 1px solid rgba($lpb-crema, 0.08); }
    th:first-child { text-align: start; }
    thead th { font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase; color: rgba($lpb-crema, 0.5); }
    tbody th { font-weight: 600; }
    tfoot th { text-align: start; }
    small { display: block; margin-block-start: 0.2rem; font-size: 0.75rem; color: rgba($lpb-crema, 0.55); max-inline-size: 34rem; }

    @media (max-width: 520px) {
      font-size: 0.8rem;
      th, td { padding-inline: 0.2rem; }
      thead th { font-size: 0.6rem; letter-spacing: 0.04em; }
    }
  }

  &__off { th, td { color: $lpb-aqua; } }

  &__total {
    th, td { border: 0; padding-block-start: 1rem; }
    th { font-size: 0.95rem; }
    td { font-family: $serif; font-size: clamp(1.5rem, 4vw, 2.4rem); color: $lpb-crema; }
  }

  &__facts {
    list-style: none;
    margin: 1.25rem 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;

    li { padding: 0.55rem 0.9rem; border-radius: 999px; background: rgba($lpb-crema, 0.05); font-size: 0.8rem; color: rgba($lpb-crema, 0.75); }
    strong { color: $lpb-crema; }
  }

  &__note { margin: 1.25rem 0 0; font-size: 0.72rem; line-height: 1.5; color: rgba($lpb-crema, 0.45); }
}

.sr-only { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

// PDF: solo la cotización, en claro
@media print {
  @page { size: A4; margin: 16mm; }
  :global(html), :global(body), :global(.app) { background: #fff !important; }
  // Oculta todo menos la cotización y sus contenedores
  .mk *:not(:has(.final)):not(.final):not(.final *) { display: none !important; }
  .mk, .mk *:has(.final) { background: none !important; border: 0 !important; padding: 0 !important; margin: 0 !important; min-block-size: 0 !important; box-shadow: none !important; }
  .final {
    margin: 0;
    max-inline-size: none;
    border: 0;
    background: none;
    color: $lpb-cafe;
    animation: none;

    .eyebrow, &__off th, &__off td, &__commit i { color: #2f7f7c !important; }
    &__meta, &__note, &__table small, &__table thead th { color: rgba($lpb-cafe, 0.65) !important; }
    &__table th, &__table td { border-color: rgba($lpb-cafe, 0.15); color: $lpb-cafe; }
    &__total td { color: $lpb-cafe; }
    &__facts li { background: rgba($lpb-cafe, 0.06); color: $lpb-cafe; strong { color: $lpb-cafe; } }
    &__commit { background: rgba($lpb-aqua, 0.15) !important; color: $lpb-cafe !important; }
    &__dl, .book, &__next { display: none !important; }
    &__print { display: block; }
  }
}

.plan__tt { margin: -0.4rem 0 0; font-size: 0.78rem; color: rgba($lpb-crema, 0.75); i { margin-inline-end: 0.3rem; } }

.quote {
  padding: 0.8rem 1rem;
  border-radius: 1rem;
  background: rgba($night, 0.45);
  border: 1px solid rgba($lpb-crema, 0.08);

  &__label { margin: 0; font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: rgba($lpb-crema, 0.55); }

  &__total {
    margin: 0.2rem 0 0;
    font-family: $serif;
    font-size: clamp(2.2rem, 4.5vw, 2.8rem);
    line-height: 1;
    font-variant-numeric: tabular-nums;

    span { margin-inline-start: 0.4rem; font-family: inherit; font-size: 0.8rem; color: rgba($lpb-crema, 0.5); }
  }

  &__sub { margin: 0.3rem 0 0; font-size: 0.78rem; color: $lpb-aqua; }

  &__lines {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;

    li { padding: 0.2rem 0.6rem; border-radius: 999px; border: 1px solid rgba($lpb-crema, 0.14); font-size: 0.76rem; color: rgba($lpb-crema, 0.85); font-variant-numeric: tabular-nums; }
  }
}

.builder {
  margin: 0;
  padding: 0;
  border: 0;

  legend { padding: 0; margin-block-end: 0.4rem; font-family: $serif; font-size: clamp(1.4rem, 3.5vw, 1.9rem); }
  &__hint { margin: 0 0 1rem; font-size: 0.88rem; color: rgba($lpb-crema, 0.6); }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;

    li {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding: 0.75rem 0.75rem 0.75rem 1.1rem;
      border: 1px solid rgba($lpb-crema, 0.12);
      border-radius: 1rem;
      background: rgba($lpb-crema, 0.03);
      transition: border-color $dur-enter $ease-soft, background-color $dur-enter $ease-soft;

      > i { inline-size: 1.4rem; font-size: 1.2rem; text-align: center; color: rgba($lpb-crema, 0.5); transition: color $dur-enter $ease-soft; }
    }

    .is-on { border-color: rgba($lpb-aqua, 0.7); background: rgba($lpb-aqua, 0.08); > i { color: $lpb-aqua; } }
  }

  &__name {
    display: flex;
    flex-direction: column;
    margin-inline-end: auto;
    strong { font-size: 1rem; }
    small { font-size: 0.78rem; color: rgba($lpb-crema, 0.55); }
  }
}

.stepper {
  display: flex;
  align-items: center;
  gap: 0.25rem;

  button {
    display: grid;
    place-items: center;
    inline-size: 2.6rem;
    block-size: 2.6rem;
    border: 1px solid rgba($lpb-crema, 0.18);
    border-radius: 50%;
    background: none;
    color: $lpb-crema;
    cursor: pointer;
    transition: background-color $dur-enter $ease-soft, border-color $dur-enter $ease-soft, scale 0.15s $ease-soft;

    &:hover:not(:disabled) { border-color: $lpb-aqua; background: rgba($lpb-aqua, 0.15); }
    &:active:not(:disabled) { scale: 0.9; }
    &:disabled { opacity: 0.3; cursor: not-allowed; }
    &:focus-visible { outline: 2px solid $lpb-aqua; outline-offset: 2px; }
  }

  output {
    min-inline-size: 2rem;
    text-align: center;
    font-family: $serif;
    font-size: 1.4rem;
    font-variant-numeric: tabular-nums;

    @media (prefers-reduced-motion: no-preference) { animation: pop 0.3s $ease-soft; }
  }
}

@keyframes pop {
  from { scale: 1.45; color: $lpb-aqua; }
}

.level {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.1rem;
  border-radius: 1rem;
  border: 1px solid rgba($lpb-aqua, 0.35);
  background: linear-gradient(100deg, rgba($lpb-aqua, 0.14), rgba($lpb-celeste, 0.05));

  > i {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    inline-size: 2.8rem;
    block-size: 2.8rem;
    border-radius: 50%;
    background: $lpb-aqua;
    color: $lpb-cafe;
    font-size: 1.1rem;
  }

  > div { flex: 1; }
  p { margin: 0; font-size: 0.95rem; strong { color: $lpb-aqua; } }
  small { display: block; margin-block-start: 0.4rem; font-size: 0.78rem; color: rgba($lpb-crema, 0.65); }

  &__bar {
    margin-block-start: 0.5rem;
    block-size: 6px;
    border-radius: 999px;
    background: rgba($lpb-crema, 0.1);
    overflow: hidden;

    span { display: block; block-size: 100%; border-radius: inherit; background: linear-gradient(90deg, $lpb-aqua, $lpb-celeste); transition: inline-size 0.5s $ease-soft; }
  }

  &--embajadora > i { background: linear-gradient(135deg, #f5d27a, $lpb-aqua); }
}

@keyframes live-pulse {
  70% { box-shadow: 0 0 0 0.45rem rgba(#6ee7a8, 0); }
  100% { box-shadow: 0 0 0 0 rgba(#6ee7a8, 0); }
}

.kpis {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  gap: 0.5rem;

  li {
    position: relative;
    flex: 1 1 0;
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.8rem 0.7rem 0.7rem;

    @media (max-width: 480px) { padding: 0.75rem 0.5rem 0.6rem; }
    border: 1px solid rgba($lpb-crema, 0.1);
    border-radius: 0.9rem;
    background: rgba($night, 0.35);
    transition: border-color $dur-enter $ease-soft, background-color $dur-enter $ease-soft;

    strong { font-family: $serif; font-weight: 400; font-size: clamp(1.1rem, 5.2vw, 1.45rem); line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap; }
    > span:last-child { font-size: 0.68rem; line-height: 1.3; color: rgba($lpb-crema, 0.6); overflow-wrap: anywhere; }
  }

  .is-focus { border-color: $lpb-aqua; background: rgba($lpb-aqua, 0.12); }

  &__tag {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0.6rem;
    translate: 0 -55%;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: $lpb-aqua;
    color: $lpb-cafe;
    font-size: 0.6rem;
    font-weight: 700;
    white-space: nowrap;
  }
}

.meter {
  p { margin: 0; font-size: 0.85rem; color: rgba($lpb-crema, 0.8); strong { color: $lpb-crema; font-size: 1.05rem; } }
  small { display: block; margin-block-start: 0.4rem; font-size: 0.7rem; color: rgba($lpb-crema, 0.5); }

  &__bar {
    margin-block-start: 0.55rem;
    block-size: 6px;
    border-radius: 999px;
    background: rgba($lpb-crema, 0.08);
    overflow: hidden;

    span { display: block; block-size: 100%; border-radius: inherit; background: linear-gradient(90deg, $lpb-aqua, $lpb-celeste); }
  }
}

.case {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.6rem 0.9rem 0.6rem 0.6rem;
  border: 1px solid rgba($lpb-crema, 0.1);
  border-radius: 1rem;
  background: rgba($night, 0.35);
  color: $lpb-crema;
  text-decoration: none;
  transition: border-color $dur-enter $ease-soft;

  &:hover { border-color: $lpb-aqua; }

  > img { inline-size: 3.1rem; block-size: 4.6rem; border-radius: 0.6rem; object-fit: cover; flex-shrink: 0; }
  > i { margin-inline-start: auto; font-size: 0.75rem; color: rgba($lpb-crema, 0.5); }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-inline-size: 0;

    small { font-size: 0.65rem; letter-spacing: 0.08em; text-transform: uppercase; color: $lpb-aqua; }
    strong { display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; img { inline-size: 1.25rem; block-size: 1.25rem; border-radius: 50%; } }
    span { font-size: 0.75rem; line-height: 1.4; color: rgba($lpb-crema, 0.7); }
  }

  @media (max-width: 480px) { > img { inline-size: 2.6rem; block-size: 3.9rem; } }
}

.case-enter-active, .case-leave-active { transition: opacity 0.25s $ease-soft, translate 0.25s $ease-soft; }
.case-enter-from { opacity: 0; translate: 0 0.5rem; }
.case-leave-to { opacity: 0; translate: 0 -0.5rem; }

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;

  label { font-size: 0.85rem; font-weight: 600; }
  .opt { font-weight: 400; color: rgba($lpb-crema, 0.5); }

  input,
  textarea {
    inline-size: 100%;
    padding: 0.8rem 1rem;
    border: 1px solid rgba($lpb-crema, 0.18);
    border-radius: 0.75rem;
    background: rgba($lpb-crema, 0.04);
    color: $lpb-crema;
    font: inherit;
    transition: border-color $dur-enter $ease-soft;

    &::placeholder { color: rgba($lpb-crema, 0.35); }
    &:focus-visible { outline: 2px solid $lpb-aqua; outline-offset: 1px; }
    &:user-invalid { border-color: #ff8a8a; background: rgba(#ff6b6b, 0.08); }
  }

  textarea { resize: vertical; }

  &__err {
    display: none;
    margin: 0;
    font-size: 0.8rem;
    color: #ffb4b4;

    span { font-weight: 800; margin-inline-end: 0.3rem; }
  }

  input:user-invalid + &__err { display: block; }
}


.chips {
  margin: 0;
  padding: 0;
  border: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;

  legend { padding: 0; margin-block-end: 0.75rem; font-size: 0.85rem; font-weight: 600; }
}

.chip {
  position: relative;
  cursor: pointer;

  input {
    position: absolute;
    opacity: 0;
    inset: 0;
    cursor: pointer;
  }

  span {
    display: inline-block;
    padding: 0.6rem 1rem;
    border: 1px solid rgba($lpb-crema, 0.2);
    border-radius: 999px;
    font-size: 0.88rem;
    transition: background-color $dur-enter $ease-soft, border-color $dur-enter $ease-soft, color $dur-enter $ease-soft;
  }

  &:hover span { border-color: rgba($lpb-aqua, 0.6); }
  input:checked + span { background: $lpb-aqua; border-color: $lpb-aqua; color: $lpb-cafe; font-weight: 600; }
  input:focus-visible + span { outline: 2px solid $lpb-aqua; outline-offset: 2px; }
  input:user-invalid + span { border-color: #ff8a8a; }
}

.offer__social { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-block-start: 1rem; }

.pill:disabled { opacity: 0.6; cursor: progress; }

.cta {
  text-align: center;
  padding-block-end: clamp(5rem, 12vw, 8rem);

  h2 { margin-inline: auto; }

  &__row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    margin-block-start: 2rem;
  }
}
</style>
