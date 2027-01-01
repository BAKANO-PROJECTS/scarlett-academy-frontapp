<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { PlanId } from '@/config/coaching'
import { useOffers } from '@/views/Presale/useOffers'
import PaymentTrust from '@/components/presale/PaymentTrust.vue'

const props = defineProps<{ previous: PlanId }>()
const emit = defineEmits<{ close: [] }>()
const { status, prices, plans, money, bonusDays, perMonth, checkout, track } = useOffers()
const dialog = ref<HTMLDialogElement>()
const offer = computed(() => {
  if (status.value !== 'ready') return
  const monthly = plans.value.find(p => p.id === 'monthly')
  const quarterly = plans.value.find(p => p.id === 'quarterly')
  if (props.previous === 'monthly') {
    if (quarterly && prices.value.quarterly / 3 < prices.value.monthly) return quarterly
    return
  }
  if (monthly && prices.value.monthly < prices.value[props.previous]) return monthly
  if (quarterly && prices.value.quarterly < prices.value[props.previous]) return quarterly
})

const seenKey = 'letts-alternative-shown'
let shown = false
function show() {
  if (!dialog.value || status.value === 'loading') return
  if (!offer.value) { emit('close'); return }
  if (shown) return
  try {
    if (sessionStorage.getItem(seenKey)) { emit('close'); return }
    sessionStorage.setItem(seenKey, '1')
  } catch { /* La sesión en memoria sigue disponible. */ }
  shown = true
  dialog.value.showModal()
}
onMounted(show)
watch(offer, show, { flush: 'post' })
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" class="alternative" aria-labelledby="alternative-title" @close="emit('close')"
    @click.self="dialog?.close()">
    <div v-if="offer" class="panel">
      <button type="button" class="close" aria-label="Cerrar oferta" autofocus @click="dialog?.close()">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <p class="name">{{ offer.benefit }} · {{ offer.name }}</p>
      <h2 id="alternative-title">{{ offer.id === 'monthly' ? '¿Empezamos con un mes?' : '¿Entrenamos 3 meses?' }}</h2>
      <p class="detail">{{ offer.id === 'quarterly' ? 'Te preparo tu rutina y la ajusto cada mes.' : 'Te guío en cada ejercicio desde el primer día.' }}</p>
      <div class="summary">
        <p class="price"><strong>{{ money(prices[offer.id]) }} USD</strong> por {{ offer.duration }}</p>
        <p v-if="offer.id === 'quarterly'">
          Un solo pago · <strong>{{ perMonth(offer.id) }} al mes</strong><template v-if="previous === 'monthly'"> en vez de {{ money(prices.monthly) }}</template>
        </p>
        <p v-else-if="bonusDays[offer.id]">{{ bonusDays[offer.id] }} días extra de regalo</p>
      </div>
      <RouterLink class="choose" :to="checkout(offer.id)" @click="track(offer.id)">Elegir {{ offer.benefit }}</RouterLink>
      <PaymentTrust />
      <button type="button" class="skip" @click="dialog?.close()">
        No quiero cambiar mi vida
        <span><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver a los planes</span>
      </button>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.alternative {
  margin: auto;
  width: min(91vw, 410px);
  max-height: 90dvh;
  border: 0;
  border-radius: 26px;
  background: $lpb-crema;
  color: $letts-cacao;
  box-shadow: 0 18px 80px rgba($letts-cacao, .22);
  overscroll-behavior: contain;
  &::backdrop { background: rgba($letts-cacao, .46); backdrop-filter: blur(4px); }
}
.panel { position: relative; padding: 1.6rem 1.15rem .75rem; text-align: center; }
.name { padding-inline: 2.25rem; font-size: .84rem; color: $letts-canela; font-weight: 700; }
.close { position: absolute; inset: .55rem .55rem auto auto; width: 44px; height: 44px; border-radius: 50%; }
h2 { margin: .8rem auto .5rem; font: 800 clamp(1.55rem, 6vw, 1.85rem)/1.12 $font-sans; letter-spacing: -.045em; text-wrap: balance; }
.detail { margin: auto; max-width: 31ch; font-size: .92rem; text-wrap: balance; }
.summary { margin: 1rem 0; padding: .85rem .5rem; background: $letts-piel; border-radius: 16px; font-size: .84rem; line-height: 1.45; }
.price { font-size: .95rem; }
.price strong { font-size: 1.38rem; letter-spacing: -.03em; }
.payment-trust { margin-top: .85rem; }
.choose, .skip { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 48px; font-weight: 700; border-radius: 2rem; }
.choose { background: $letts-cacao; color: white; }
.skip {
  flex-direction: column;
  gap: .2rem;
  margin-top: 1rem;
  padding: .6rem .45rem;
  border: 1px solid $letts-canela;
  border-radius: 16px;
  font-size: 1rem;
  line-height: 1.35;
  color: $letts-cacao;
  span { display: inline-flex; align-items: center; gap: .45rem; font-size: .88rem; font-weight: 600; }
}
.close:hover, .skip:hover { background: rgba($letts-cacao, .06); }
:focus-visible { outline: 2px solid $letts-canela; outline-offset: 3px; }
@media (min-width: 480px) {
  .panel { padding: 1.85rem 1.6rem .95rem; }
  .summary { margin-block: 1.25rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .alternative[open] { animation: letts-enter .3s var(--letts-ease); }
  .alternative[open]::backdrop { animation: dim .25s ease; }
  .choose:hover { background: $letts-canela; }
  .skip i { transition: translate .2s var(--letts-ease); }
  .skip:is(:hover, :focus-visible) i { translate: -3px; }
}
@keyframes dim { from { opacity: 0; } }
</style>
