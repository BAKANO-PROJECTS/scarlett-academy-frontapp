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
export const OG_IMAGE =
  'https://res.cloudinary.com/kyt3rjjz/image/upload/w_1200,h_630,c_fill,g_face,q_auto,f_jpg/metodosk/sk-14'

export const BRAND_TITLE = offerMeta.inicio.title
export const BRAND_DESC = offerMeta.inicio.description
