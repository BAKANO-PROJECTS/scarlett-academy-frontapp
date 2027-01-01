import { offerMeta } from '@/config/offerMeta'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    description?: string
    canonical?: string
    ogTitle?: string
    ogDescription?: string
    ogUrl?: string
    ogImage?: string
    requiresAuth?: boolean
    requiresAdmin?: boolean
  }
}

export const SITE = 'https://scarlettcordova.com'
export const OG_IMAGE = `${SITE}/letts/portada.jpg`

export const BRAND_TITLE = offerMeta.inicio.title
export const BRAND_DESC = offerMeta.inicio.description
