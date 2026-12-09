import { computed, inject, nextTick, provide, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { API_BASE_URL } from '@/config/api'
import { REELS, STATIC, c } from './content'
import type { Breakdown, MediaKitData } from './content'

// Cifras en vivo del media kit (API de Instagram) y todo lo que se calcula a partir de ellas.
export function createMediaKitData() {
  const data = shallowRef<MediaKitData | null>(null)
  const now = ref(Date.now())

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

  async function loadData() {
    try {
      const res = await fetch(`${API_BASE_URL}/media-kit`)
      if (res.ok) data.value = (await res.json()).data ?? null
      // Audiencia y posts agregan secciones: recalcula dónde empieza cada animación
      await nextTick()
      ScrollTrigger.refresh()
    } catch { /* sin conexión: quedan las cifras fijas */ }
  }

  // Cifras por reel de marca: base de las medianas del cotizador y de los casos reales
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

  // "Su comunidad compra": datos reales de sus reels con marcas
  const intent = computed(() => data.value?.purchaseIntent ?? null)
  const intentQuotes = computed(() => (intent.value?.examples ?? []).filter((q) => typeof q === 'object').map((q) => ({ ...q, reel: REELS.find((r) => r.code === q.code) })))
  const brandActs = computed(() => reelMetrics.value.reduce((s, m) => s + m.acts, 0))
  const brandComments = computed(() => reelMetrics.value.reduce((s, m) => s + m.comments, 0))

  // Real, últimos 28 días: qué parte de quienes la ven hace algo
  const actRate = computed(() => {
    const a = data.value?.account28d
    return a?.reach && a.accountsEngaged ? (a.accountsEngaged / a.reach) * 100 : null
  })

  return {
    data, now, followers, ago, stats, reelStats, audience, loadData, reelMetrics,
    intent, intentQuotes, brandActs, brandComments, actRate,
  }
}

export type MediaKitState = ReturnType<typeof createMediaKitData>
const KEY: InjectionKey<MediaKitState> = Symbol('mediaKit')

/** La vista crea el estado una vez y lo comparte con sus secciones. */
export function provideMediaKitData() {
  const state = createMediaKitData()
  provide(KEY, state)
  return state
}
export const useMediaKitData = () => inject(KEY)!
