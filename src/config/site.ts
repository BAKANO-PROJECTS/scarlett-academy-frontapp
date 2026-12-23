// Configuración pública. Contenido del Método SK verificado en metodosk.ec el 23/09/2026.
// Los enlaces del ebook se conservan para componentes heredados; la portada presenta los dos retos SK.

export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin
export const INSTAGRAM_URL = import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/scarlettcordova9/'
export const INSTAGRAM_HANDLE = '@scarlettcordova9'
export const TIKTOK_URL = 'https://www.tiktok.com/@scarlettcordova9'

// shortcut: cifras escritas a mano (revisadas en los perfiles el 06/12/2026: IG 337.818, TikTok 437,9 mil); actualizarlas cuando suban.
export const SOCIALS = [
  { name: 'Instagram', icon: 'fa-instagram', url: INSTAGRAM_URL, followers: '337 mil' },
  { name: 'TikTok', icon: 'fa-tiktok', url: TIKTOK_URL, followers: '437 mil' },
] as const

/** Funnel del ebook — tiene su propio checkout. */
export const EBOOK_URL = import.meta.env.VITE_EBOOK_URL || 'https://ebook.scarlettcordova.com/'

/** Funnel del reto — tiene su propio checkout. */
export const RETO_URL = import.meta.env.VITE_RETO_URL || 'https://metodosk.ec/'

/** Ancla de la sección informativa del reto dentro del home. */
export const RETO_HASH = '#reto'

/** Añade la etiqueta de origen del clic para poder atribuir la venta. */
const withPlacement = (base: string, placement?: string): string => {
  if (!placement) return base
  const url = new URL(base)
  url.searchParams.set('from', placement)
  return url.toString()
}

/** CTA de compra del ebook — sale al funnel del ebook. */
export const buildEbookUrl = (placement?: string): string =>
  withPlacement(EBOOK_URL, placement)

/** CTA de compra del reto — sale al funnel del reto. */
export const buildRetoUrl = (placement?: string): string =>
  withPlacement(RETO_URL, placement)

export const CLOUDINARY_CDN = 'https://res.cloudinary.com/kyt3rjjz/image/upload'

/** Helper para URLs de Cloudinary con transformaciones */
export const cld = (publicId: string, transform = 'q_auto,f_auto'): string =>
  `${CLOUDINARY_CDN}/${transform}/${publicId}`

export const SITE_COPY = {
  brand: 'Scarlett Cordova',
  brandShort: 'Scarlett',
  tagline: 'Cambia desde adentro. Entrena con ciencia.',
  ctaPrimary: 'Entrar a mi cuenta',
  ctaPrimaryShort: 'Entrar',
  ctaSecondary: 'Crear cuenta',
} as const

/** Precio fijo del ebook. El del reto lo manda el backend. */
export const EBOOK_PRICE = 33

export interface ProductCard {
  id: 'ebook' | 'reto'
  /** Etiqueta corta sobre el título. */
  eyebrow: string
  name: string
  claim: string
  description: string
  /** Lo que se lleva, en 4 puntos. */
  includes: string[]
  priceNote: string
  cta: string
  /** Siempre true: la compra ocurre fuera, en el funnel del producto. */
  external: boolean
  href: string
  /** Para quién es — ayuda a elegir sin leer todo. */
  forWho: string
}

export const PRODUCTS: ProductCard[] = [
  {
    id: 'ebook',
    eyebrow: 'Ebook digital · Empieza hoy',
    name: 'Quema Grasa, Construye Músculo',
    claim: 'Entiende tu cuerpo antes de exigirle.',
    description:
      'El manual para dejar de improvisar: déficit sin drama, tus macros calculados y comida que no te da miedo. Lo lees hoy y lo aplicas mañana.',
    includes: [
      'Tu fórmula de macros según tu peso y actividad',
      'Recetas y Scar-Tips para desayuno, almuerzo y cena',
      'Suplementación explicada sin atajos inútiles',
      'Rutinas de lunes a viernes con biseries y dropsets',
    ],
    priceNote: 'Pago único · Acceso inmediato',
    cta: 'Quiero el ebook',
    external: true,
    href: EBOOK_URL,
    forWho: 'Si quieres entender el porqué y arrancar por tu cuenta.',
  },
  {
    id: 'reto',
    eyebrow: 'Reto Método SK · 3 meses',
    name: 'Método SK',
    claim: 'Tu cuerpo cambia cuando el plan tiene método.',
    description:
      'Entrenamiento en casa o en gimnasio y plan de nutrición pensados para 3 meses. Con seguimiento, comunidad y clases en vivo. Sin depender de la motivación.',
    includes: [
      'Plan de entrenamiento de 3 meses, casa o gimnasio',
      'Nutrición por Karen López, nutricionista',
      'Clases en vivo y comunidad de acompañamiento',
      'Acceso a la plataforma con tu progreso y logros',
    ],
    priceNote: 'Acceso 3 meses · Cupos limitados',
    cta: 'Quiero mi cupo',
    external: true,
    href: RETO_URL,
    forWho: 'Si quieres que te lleven de la mano y no soltar a la semana 3.',
  },
]

export const EBOOK = PRODUCTS[0]
export const RETO = PRODUCTS[1]

/** Oferta publicada en metodosk.ec; revisar este importe cuando cambie su oferta. */
export const METHOD_SK = {
  name: 'Método SK',
  title: 'Scarlett Córdova | Método SK · Entrenamiento y nutrición',
  description: 'Entrena con Scarlett Córdova durante 3 meses. Elige SK Recomposición o SK Volumen: entrenamiento en casa o gimnasio, nutrición y 3 masterclasses. Un solo pago de $111.',
  price: 111,
  accessMonths: 3,
  nutritionWeeks: 12,
  masterclasses: 3,
  source: 'https://metodosk.ec/',
  verifiedAt: '2026-09-23',
  karenInstagram: 'https://www.instagram.com/nutricionistakarenlopez',
  storeUrl: 'https://www.amazon.com/shop/scarlettcordova9',
  email: 'hola@metodosk.com',
  challenges: [
    { id: 'recomposicion', name: 'SK Recomposición', goal: 'Quema grasa y construye músculo', description: 'Entrenamiento de fuerza y nutrición enfocados en reducir grasa y construir músculo.', forWho: 'Para verte más definida y firme.', photo: 'heroine' },
    { id: 'volumen', name: 'SK Volumen', goal: 'Aumenta músculo con estrategia', description: 'Progresión de cargas y alimentación orientadas a la ganancia de masa muscular.', forWho: 'Para ganar músculo y desarrollar tus curvas.', photo: 'warm' },
  ],
  includes: [
    { title: 'Casa o gimnasio', text: 'Las dos versiones de las rutinas para entrenar donde puedas.' },
    { title: 'Movilidad y técnica', text: 'Calentamiento guiado y variantes para tres niveles.' },
    { title: 'Progresión mes a mes', text: 'Series, repeticiones y descansos organizados durante los 3 meses.' },
    { title: 'Nutrición con objetivo', text: 'Porciones, opciones de comidas e intercambios según tu reto.' },
    { title: '3 masterclasses', text: 'Una clase de nutrición por mes, más videos educativos y recomendaciones de suplementación.' },
    { title: 'Guía de seguimiento', text: 'Registra tus cargas, medidas y avances en la guía del Método SK.' },
  ],
  stages: [
    { month: '01', title: 'Base y técnica', text: 'Aprende los movimientos, organiza tus comidas y construye el hábito.' },
    { month: '02', title: 'Progresión', text: 'Avanza en las cargas y en el volumen de entrenamiento.' },
    { month: '03', title: 'Consolidación', text: 'Afina tu proceso y registra los avances de tu reto.' },
  ],
} as const

export const METHOD_FAQ = [
  { q: '¿Cuál reto elijo?', a: 'SK Recomposición si tu objetivo es reducir grasa y construir músculo. SK Volumen si buscas aumentar masa muscular. Ambos incluyen entrenamiento y nutrición durante 3 meses.' },
  { q: '¿Necesito ir al gimnasio?', a: 'No. Las rutinas tienen una versión para casa con equipo mínimo y otra para gimnasio. Puedes cambiar según tu semana.' },
  { q: '¿Puedo empezar sin experiencia?', a: 'Sí. El método incluye niveles principiante, intermedio y avanzado, con variantes de los ejercicios, movilidad y calentamiento.' },
  { q: '¿Qué incluye la nutrición?', a: 'Planes de alimentación para los 3 meses, porciones y opciones de comidas, fotos de productos según tu país y ciudad, recomendaciones de suplementación, videos educativos y 3 masterclasses: una por mes.' },
  { q: '¿Cuánto dura cada sesión?', a: 'Entre 45 y 60 minutos, incluyendo la movilidad y el calentamiento.' },
  { q: '¿Cómo recibo mi acceso?', a: 'Cuando se confirma el pago, recibes el acceso y las instrucciones para empezar en tu correo electrónico.' },
  { q: '¿Cuánto cuesta?', a: 'La oferta vigente del Método SK es de $111 en un solo pago por los 3 meses completos. La inscripción y el pago se realizan en metodosk.ec mediante PayPhone.' },
] as const

export const buildMethodEnrollmentUrl = (placement?: string): string => {
  const url = new URL(buildRetoUrl(placement))
  url.hash = 'precio'
  return url.toString()
}

/** Completar únicamente con las fotos reales y confirmadas de la transformación de Scarlett. */
export const SCARLETT_TRANSFORMATION = {
  beforeSrc: '',
  afterSrc: '',
} as const

/** Bienvenidas de Scarlett. Solo se pide el MP4 al pulsar reproducir. */
function welcomeVideo(version: string, file: string, frame: string, duration: string) {
  const base = 'https://res.cloudinary.com/kyt3rjjz/video/upload'
  const path = `${version}/scarlett/quema-grasa-construye-musculo/bienvenida/${file}`
  return { src: `${base}/${path}.mp4`, poster: `${base}/so_${frame},w_960,q_auto/${path}.jpg`, duration }
}
export const WELCOME_VIDEOS = {
  home: welcomeVideo('v1797985419', 'casa-6504642d', '0.7', '0:58'),
  gym: welcomeVideo('v1797985420', 'gym-1e597511', '0.3', '1:05'),
}
