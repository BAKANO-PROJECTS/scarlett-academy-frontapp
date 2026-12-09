// Contenido fijo del media kit: reels destacados, marcas, credenciales, cifras de respaldo y formatos.

export type Breakdown = { key: string; value: number }[]
export interface MediaKitData {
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
export const REELS = [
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
export const BRANDS: Record<string, { name: string; followers: number }> = {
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
export const logo = (h: string) => `/media-kit/brands/${h}.webp`
export const MARQUEE = Object.keys(BRANDS)

export const CREDENTIALS = [
  ['ISSA', 'Entrenadora personal certificada · EE. UU.'],
  ['IFBB', 'Federación Internacional de Fitness y Fisicoculturismo'],
  ['ESPE', 'Universidad de las Fuerzas Armadas'],
  ['FEFICULP', 'Federación de Fisicoculturismo de Pichincha'],
  ['RCP', 'Reanimación cardiopulmonar'],
] as const

// shortcut: cifras escritas a mano el 06/12/2026; Instagram se reemplaza solo con la API, TikTok no tiene API conectada.
export const STATIC = { igFollowers: 337818, tiktokFollowers: 437900, tiktokLikes: 12500000 }

export const reelSrc = (code: string) => ({ cover: `/media-kit/reels/${code}.webp`, video: `/media-kit/reels/${code}.mp4` })

// Entorno: hover real, movimiento reducido y celular
export const canHover = typeof window !== 'undefined' && matchMedia('(hover: hover)').matches
export const motionReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const isMobile = () => matchMedia('(max-width: 760px)').matches

// Formatos de números y fechas
const fmt = new Intl.NumberFormat('es-EC')
const compact = new Intl.NumberFormat('es-EC', { notation: 'compact', maximumFractionDigits: 1 })
export const n = (v: number | null | undefined) => (v == null ? '—' : fmt.format(v))
export const c = (v: number | null | undefined) => (v == null ? '—' : compact.format(v))
const money = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const usd = (v: number) => money.format(v)
export const usd2 = (v: number) => `$${v.toFixed(2).replace('.', ',')}`
export const off = (v: number) => `${Math.round(v * 100)} %`
export const fmtDate = (d: Date) => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' })
