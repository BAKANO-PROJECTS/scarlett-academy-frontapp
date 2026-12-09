import { SITE_URL } from '@/config/site'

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

export const SITE = SITE_URL
export const OG_IMAGE =
  'https://res.cloudinary.com/kyt3rjjz/image/upload/w_1200,h_630,c_fill,g_face,q_auto,f_jpg/metodosk/sk-14'

export const BRAND_TITLE = 'Scarlett Córdova | Asesorías online personalizadas'
export const BRAND_DESC =
  'Entrena con Scarlett Córdova. Respondes 7 preguntas y tu plan se arma según tus respuestas. Mensual, semestral o anual VIP.'
