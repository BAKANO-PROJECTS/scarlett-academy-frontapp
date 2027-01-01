import type { RouteLocationNormalized } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { BRAND_DESC, BRAND_TITLE, OG_IMAGE, SITE } from './meta'

// Secciones con contenido de ejemplo: no se muestran hasta tener contenido real.
const PLACEHOLDER_ROUTES = new Set(['courses', 'course-detail', 'lesson', 'live-classes', 'schedule', 'recipes', 'achievements'])

// Solo destinos conocidos. No reenviamos parámetros privados ni URLs externas.
const returnRoutes = ['training-plan', 'training-progress', 'payments', 'settings', 'admin-coaching',
  'admin-courses', 'admin-payments', 'admin-users', 'admin-vips']

export function afterLogin(next: unknown, admin: boolean) {
  if (next === 'cuestionario' && !admin) return 'paid-intake'
  if (typeof next === 'string' && returnRoutes.includes(next) && next.startsWith('admin-') === admin) return next
  return admin ? 'admin-coaching' : 'dashboard'
}

export function loginFor(to: RouteLocationNormalized, expired = false) {
  const query: Record<string, string> = {}
  if (expired) query.sesion = 'vencida'
  if (to.name === 'paid-intake') query.siguiente = 'cuestionario'
  if (expired && typeof to.name === 'string' && returnRoutes.includes(to.name)) query.siguiente = to.name
  return { name: 'login', query, replace: true }
}

export function accessGuard(to: RouteLocationNormalized) {
  // Los enlaces anteriores a secciones de la portada siguen llegando a su contenido.
  if (to.name === 'presale' && ['#certificaciones', '#programas', '#planes', '#como-funciona', '#reto'].includes(to.hash)) {
    return { name: 'home', hash: to.hash, query: to.query, replace: true }
  }
  if (PLACEHOLDER_ROUTES.has(String(to.name))) return { name: 'dashboard' }
  const userStore = useUserStore()
  const expired = userStore.sessionExpired()
  if (expired) userStore.clear()
  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    return loginFor(to, expired)
  }
  if (to.meta.requiresAdmin && userStore.role !== 'admin') {
    return { name: 'no-permission' }
  }

  // Sin acceso activo se queda en "Mi asesoría", que le explica cómo empezar.
  // (Antes iba a Pagos, que muestra el reto viejo de $87.)

  // Un enlace de recuperación también puede abrirse en un navegador con sesión.
  const publicAuthRoutes = ['login', 'register', 'forgot-password']
  if (publicAuthRoutes.includes(String(to.name)) && userStore.isAuthenticated) {
    return userStore.role === 'admin' ? { name: 'admin-coaching' } : { name: 'dashboard' }
  }
}

// ── SEO dinámico por ruta ──────────────────────────────────────────────────────
const setMeta = (name: string, content: string) => {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.name = name
    document.head.appendChild(el)
  }
  el.content = content
}

const setOgMeta = (property: string, content: string) => {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.content = content
}

const setCanonical = (href: string) => {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

export function seoAfterEach(to: RouteLocationNormalized) {
  const meta = to.meta
  // metodosk.ec sigue apuntando a este frontend: normaliza cualquier copy
  // heredado al dominio desde el que se sirve realmente la página.
  const rebrand = (value: string) =>
    value.replaceAll('metodosk.ec', new URL(SITE).hostname)
  const indexable = !meta.requiresAuth && !meta.requiresAdmin &&
    ['home', 'presale', 'routine', 'terms', 'privacy-policy', 'legal-notice', 'coaching', 'login', 'register', 'media-kit'].includes(String(to.name)) &&
    !Object.keys(to.query).some(key => /^(comprar|token|ctoken|email|code|t|f|sesion|siguiente)$/i.test(key)) &&
    !location.hostname.endsWith('.vercel.app')
  setMeta('robots', indexable ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex, nofollow')
  document.title = rebrand(meta.title ?? BRAND_TITLE)
  setMeta('description', rebrand(meta.description ?? BRAND_DESC))
  setOgMeta('og:title', rebrand(meta.ogTitle ?? meta.title ?? BRAND_TITLE))
  setOgMeta('og:description', rebrand(meta.ogDescription ?? meta.description ?? BRAND_DESC))
  setOgMeta('og:url', meta.ogUrl ?? SITE)
  setOgMeta('og:image', meta.ogImage ?? OG_IMAGE)
  setMeta('twitter:title', meta.ogTitle ?? meta.title ?? BRAND_TITLE)
  setMeta('twitter:description', meta.ogDescription ?? meta.description ?? BRAND_DESC)
  setMeta('twitter:image', meta.ogImage ?? OG_IMAGE)
  setCanonical(meta.canonical ?? SITE)
}
