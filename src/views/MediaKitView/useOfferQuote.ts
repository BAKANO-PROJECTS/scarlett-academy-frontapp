import { computed, reactive, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { REELS, c, fmtDate, n, off } from './content'
import {
  ALL, FALLBACK, FOCUS, LEVELS, RATES, STORY_AVG_VIEWS, TARIFAS_FALLBACK, TARIFAS_URL, TIKTOK_AVG_VIEWS, median,
} from './offerConfig'
import type { Metric, RateKey, ServerQuote, Tarifas } from './offerConfig'
import type { MediaKitState } from './useMediaKitData'

// Cotizador: piezas, descuentos, inversión y estimación de alcance con las cifras reales de sus reels.
export function createOfferQuote(mk: MediaKitState) {
  const qty = reactive<Record<RateKey, number>>({ reel: 1, tiktok: 0, post: 0, story: 0 })
  const months = ref<number>(1)
  const bump = (k: RateKey, d: number) => { qty[k] = Math.min(20, Math.max(0, qty[k] + d)) }
  const totalPieces = computed(() => RATES.reduce((t, r) => t + qty[r.key], 0) * months.value)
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
  const tarifas = ref<Tarifas>({ ...TARIFAS_FALLBACK })
  async function loadTarifas() {
    try {
      const res = await fetch(TARIFAS_URL)
      const body = await res.json()
      if (res.ok && body.ok && body.tarifas?.piezas?.[0]?.precio) tarifas.value = body.tarifas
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
  const priceOf = (k: RateKey) => tarifas.value.piezas.find((p) => p.clave === k)?.precio ?? 0
  // Inversión desde: mismo cálculo que calcular() del servidor (cada descuento se redondea y baja la base del siguiente)
  const minTotal = computed(() => {
    let base = RATES.reduce((t, r) => t + qty[r.key] * priceOf(r.key), 0) * months.value
    for (const d of discounts.value) base -= Math.round(base * d.pct)
    return base
  })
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
  const quoteValidUntil = computed(() => fmtDate(new Date(Date.now() + tarifas.value.validezDias * 864e5)))

  const serverQuote = ref<ServerQuote | null>(null)
  const canBook = ref(false)
  const finalQuote = computed<ServerQuote>(() => ({
    numero: '',
    validaHasta: '',
    descuentos: discounts.value.map((d) => ({ clave: d.key, titulo: d.title, pct: d.pct, porque: d.why })),
    lineas: RATES.filter((r) => qty[r.key]).map((r) => ({ clave: r.key, nombre: r.label, red: r.where, cantidad: qty[r.key] * months.value })),
    ...serverQuote.value,
    total: serverQuote.value?.total ?? minTotal.value,
  }))
  const finalValid = computed(() => (finalQuote.value.validaHasta ? fmtDate(new Date(`${finalQuote.value.validaHasta}T12:00:00`)) : quoteValidUntil.value))

  const quoteLines = computed(() => RATES.filter((r) => qty[r.key]).map((r) => ({
    text: `${qty[r.key] * months.value} × ${r.label} ${r.where === 'TikTok' ? 'en TikTok' : ''}`.trim(),
  })))
  // El contrato de Alberto pide tipo y presupuesto: el tipo sale de las piezas; el presupuesto lo calcula el servidor
  const derivedTipo = computed(() => (months.value > 1 ? 'embajadora' : totalPieces.value > 1 ? 'campana' : 'reel'))

  const pick = ref<Record<string, string>>({})
  const labelOf = (name: keyof typeof ALL) => ALL[name].options.find((o) => o[0] === pick.value[name])?.[1]

  const perPiece = computed<Record<Metric, number>>(() => {
    if (!mk.data.value) return FALLBACK
    const m = mk.reelMetrics.value
    const med = (k: Metric) => median(m.map((x) => x[k]).filter((x) => x > 0)) || FALLBACK[k]
    return { views: med('views'), reach: med('reach'), interactions: med('interactions'), acts: med('acts') }
  })
  // Solo los reels de Instagram tienen cifras por pieza en la API: el resto no suma a la estimación
  const reelPieces = computed(() => qty.reel * months.value)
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
  // Valor de lo que compra: cuánto cuesta cada reproducción
  const perView = computed(() => (finalQuote.value.total && target.value.views ? finalQuote.value.total / target.value.views : null))
  // Los números cuentan hacia su nuevo valor cada vez que la marca elige algo
  const shown = reactive({ views: 0, igViews: 0, ttViews: 0, reach: 0, interactions: 0, acts: 0 })
  watch(target, (t) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) Object.assign(shown, t)
    else gsap.to(shown, { ...t, duration: 0.9, ease: 'power3.out', overwrite: true })
  }, { immediate: true })

  const focus = computed(() => FOCUS[pick.value.objetivo ?? ''] ?? null)
  const KPIS = computed(() => [
    { key: 'reach', label: 'Personas alcanzadas', value: shown.reach },
    { key: 'interactions', label: 'Interacciones', value: shown.interactions },
    { key: 'acts', label: 'Compartidos y guardados', value: shown.acts },
  ] as const)

  // Caso real: el reel de marca que mejor rindió en lo que la marca quiere lograr
  const realCase = computed(() => {
    const obj = pick.value.objetivo
    const m = mk.reelMetrics.value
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

  return {
    qty, months, bump, totalPieces, level, tarifas, loadTarifas, discounts, totalOff, priceOf, minTotal, nextDeal,
    serverQuote, canBook, finalQuote, finalValid, quoteLines, derivedTipo, pick, labelOf, target, perView, shown,
    focus, KPIS, realCase,
  }
}

export type OfferQuote = ReturnType<typeof createOfferQuote>
