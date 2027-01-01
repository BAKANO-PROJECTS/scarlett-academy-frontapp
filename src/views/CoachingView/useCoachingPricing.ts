/**
 * Precios de /asesorias con cupón. Los precios y la preventa vienen de usePresale
 * (compartido con home y /preventa); el que se cobra lo decide el servidor.
 */
import { computed, type Ref } from 'vue'
import { SALE_PLANS, type PlanId } from '@/config/coaching'
import type { Coupon } from '@/services/coachingService'
import { usePresale } from '@/composables/usePresale'

export function useCoachingPricing(coupon: Ref<Coupon | null>) {
  const { prices, isPresale } = usePresale()

  /** El cupón no se suma a un plan que ya está en preventa (el servidor aplica la misma regla). */
  const hasCoupon = (id: PlanId) => Boolean(coupon.value) && !isPresale(id)
  const finalPrice = (id: PlanId) => hasCoupon(id) ? Math.round(prices.value[id] * (100 - coupon.value!.percent)) / 100 : prices.value[id]
  const couponUntil = computed(() => coupon.value ? new Date(coupon.value.validUntil).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' }) : '')
  const presalePlans = computed(() => SALE_PLANS.filter((p) => isPresale(p.id)))

  return { hasCoupon, finalPrice, couponUntil, presalePlans }
}
