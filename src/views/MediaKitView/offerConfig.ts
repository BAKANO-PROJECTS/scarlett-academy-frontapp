// Configuración del cotizador "Trabajemos juntos": endpoints de Alberto, pasos, piezas, niveles y respaldos.

/** Lo recibe Alberto (agentes.scarlettcordova.com): califica la oferta y redacta la respuesta para aprobar. */
export const OFFERS_URL = 'https://agentes.scarlettcordova.com/api/ofertas'
export const TARIFAS_URL = 'https://agentes.scarlettcordova.com/api/tarifas'
export const PRECAL_URL = 'https://agentes.scarlettcordova.com/api/precalificar'
export const BORRADOR_URL = 'https://agentes.scarlettcordova.com/api/borrador'
export const AGENDADA_URL = 'https://agentes.scarlettcordova.com/api/agendada'
// Calendario de Scarlett (LeadConnector): solo si el servidor de Alberto dice que la oferta califica
export const BOOKING_URL = 'https://api.leadconnectorhq.com/widget/booking/GOBpcAugh6qOUfeJGUbO'

export type Opt = readonly [value: string, text: string, hint?: string, icon?: string]
export const STEP1 = {
  objetivo: { label: '¿Qué quiere lograr tu marca?', options: [
    ['vender', 'Vender más', 'Que su comunidad compre', 'fa-cart-shopping'],
    ['lanzar', 'Lanzar un producto', 'Que se hable de lo nuevo', 'fa-rocket'],
    ['conocer', 'Que más gente nos conozca', 'Alcance y recordación', 'fa-bullhorn'],
    ['trafico', 'Llevar gente a mi tienda o web', 'Visitas con intención', 'fa-store'],
    ['contenido', 'Contenido para mis redes', 'Videos que puedo reutilizar', 'fa-camera'],
  ] as Opt[] },
}
// Piezas del media kit; el precio de cada una viene de las tarifas del servidor (la marca ve "desde $X")
export const RATES = [
  { key: 'reel', label: 'Reel', where: 'Instagram', icon: 'fa-solid fa-clapperboard' },
  { key: 'tiktok', label: 'Video', where: 'TikTok', icon: 'fa-brands fa-tiktok' },
  { key: 'post', label: 'Post', where: 'Instagram', icon: 'fa-solid fa-image' },
  { key: 'story', label: 'Historia', where: 'Instagram', icon: 'fa-solid fa-circle-play' },
] as const
export type RateKey = (typeof RATES)[number]['key']
export const MONTHS = [[1, '1 mes'], [3, '3 meses'], [6, '6 meses']] as const
export const LEVELS = [
  { min: 1, name: 'Prueba', icon: 'fa-seedling' },
  { min: 4, name: 'Campaña', icon: 'fa-layer-group' },
  { min: 10, name: 'Embajadora', icon: 'fa-crown' },
] as const

// Precios y descuentos los define el servidor de Alberto (GET /api/tarifas), el mismo que usa el cotizador del panel.
// shortcut: estos valores solo se usan si esa API no responde; al enviar, el servidor recalcula.
export interface Tarifas {
  piezas: { clave: string; precio: number }[]
  paquete: { min: number; pct: number }[]
  paqueteMotivo: string
  duracion: Record<string, number>
  duracionMotivo: string
  validezDias: number
}
export const TARIFAS_FALLBACK: Tarifas = {
  piezas: [{ clave: 'reel', precio: 1000 }, { clave: 'tiktok', precio: 1000 }, { clave: 'post', precio: 500 }, { clave: 'story', precio: 300 }],
  paquete: [{ min: 3, pct: 0.1 }, { min: 6, pct: 0.15 }],
  paqueteMotivo: 'Varias piezas se graban en una misma producción: menos días de rodaje y un solo guion base para todo el paquete.',
  duracion: { 1: 0, 3: 0.1, 6: 0.2 },
  duracionMotivo: 'Con meses de anticipación Scarlett integra tu marca a su contenido, y la repetición crea recordación: tu marca pasa a ser parte de su rutina.',
  validezDias: 15,
}

// Respuesta del servidor al enviar: número de cotización e inversión desde. El detalle se cierra en la reunión.
export interface ServerQuote {
  numero: string
  total: number
  validaHasta: string
  descuentos: { clave: string; titulo: string; pct: number; porque: string }[]
  lineas: { clave: string; nombre: string; red: string; cantidad: number }[]
}

export const STEP3 = {
  cuando: { label: '¿Para cuándo?', options: [['este-mes', 'Este mes'], ['1-3-meses', 'En 1 a 3 meses'], ['explorando', 'Estoy explorando']] as Opt[] },
  decide: { label: '¿Quién aprueba la colaboración?', options: [['yo', 'Yo decido'], ['comparto', 'Lo decido con mi equipo'], ['otro', 'Otra persona']] as Opt[] },
}
export const ALL = { ...STEP1, ...STEP3 }
export const STEPS = ['Objetivo', 'Tu paquete', 'Fechas', 'Contacto'] as const

// Panel "Tu campaña": medianas reales de sus reels para marcas (conservador: un viral no infla la cifra)
export type Metric = 'views' | 'reach' | 'interactions' | 'acts'
// shortcut: medianas del 06/12/2026 para cuando la API no responde; con datos en vivo se recalculan.
export const FALLBACK: Record<Metric, number> = { views: 65000, reach: 34000, interactions: 1500, acts: 65 }
export const median = (v: number[]) => {
  const a = [...v].sort((x, y) => x - y)
  return a.length ? (a.length % 2 ? a[(a.length - 1) / 2]! : (a[a.length / 2 - 1]! + a[a.length / 2]!) / 2) : 0
}
// shortcut: TikTok no tiene API conectada; promedio que reporta Scarlett (50–60 mil por video), se usa el piso.
export const TIKTOK_AVG_VIEWS = 50000
// shortcut: historias sin API de promedio; Scarlett reporta 30–50 mil vistas por historia, se usa el piso.
export const STORY_AVG_VIEWS = 30000

export const FOCUS: Record<string, { metric: Metric | 'comments'; tag: string }> = {
  vender: { metric: 'acts', tag: 'Señal de compra' },
  lanzar: { metric: 'views', tag: 'Clave para lanzar' },
  conocer: { metric: 'reach', tag: 'Clave para que te conozcan' },
  trafico: { metric: 'interactions', tag: 'Gente que pregunta' },
  contenido: { metric: 'views', tag: 'Rendimiento del video' },
}
