/**
 * Precios de la home. Referencia mientras responde la API; los precios reales los decide
 * el servidor. La vista los carga una vez (provideHomePricing) y las secciones los leen.
 */
import { computed, inject, provide, ref, type InjectionKey } from 'vue'
import { coachingService } from '@/services/coachingService'
import { money } from '@/composables/usePresale'

function createPricing() {
  const price = ref({ monthly: 37, semester: 246, annual: 297, annualRegular: 397 })
  const presale = ref({ active: true, deadline: '2027-01-11T23:59:59-05:00' })
  const deadline = computed(() => new Date(presale.value.deadline).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' }))
  const annualIsPresale = computed(() => presale.value.active && price.value.annual < price.value.annualRegular)

  async function load() {
    try {
      const { data } = await coachingService.plans()
      presale.value = data.data.presale
      for (const p of data.data.plans) {
        price.value[p.id] = p.price
        if (p.id === 'annual') price.value.annualRegular = p.regularPrice
      }
    } catch { /* quedan los precios de referencia */ }
  }

  return { price, deadline, annualIsPresale, money, load }
}

export type HomePricing = ReturnType<typeof createPricing>
const KEY: InjectionKey<HomePricing> = Symbol('home-pricing')

export function provideHomePricing(): HomePricing {
  const pricing = createPricing()
  provide(KEY, pricing)
  return pricing
}

export function useHomePricing(): HomePricing {
  const pricing = inject(KEY)
  if (!pricing) throw new Error('useHomePricing() necesita provideHomePricing() en HomeView')
  return pricing
}
