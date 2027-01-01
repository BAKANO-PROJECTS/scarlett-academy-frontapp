<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { PlanId } from '@/config/coaching'
import { useOffers } from '@/views/Presale/useOffers'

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
      <h2 id="alternative-title">{{ offer.id === 'monthly' ? 'Empieza con un mes' : 'Paga menos al mes' }}</h2>
      <p class="price"><strong>{{ money(prices[offer.id]) }} USD</strong> por {{ offer.duration }}</p>
      <p v-if="offer.id === 'quarterly'">{{ perMonth(offer.id) }} al mes</p>
      <p v-else-if="bonusDays[offer.id]">+ {{ bonusDays[offer.id] }} días extra</p>
      <p class="detail">{{ offer.detail }}</p>
      <RouterLink class="choose" :to="checkout(offer.id)" @click="track(offer.id)">Elegir {{ offer.benefit }}</RouterLink>
      <button type="button" class="skip" @click="dialog?.close()">Volver a los planes</button>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.alternative {
  margin: auto;
  width: min(92vw, 425px);
  max-height: 90dvh;
  border: 0;
  border-radius: 26px;
  background: $lpb-crema;
  color: $letts-cacao;
  box-shadow: 0 18px 80px rgba($letts-cacao, .22);
  overscroll-behavior: contain;
  &::backdrop { background: rgba($letts-cacao, .44); }
}
.panel { position: relative; padding: 2rem 1.4rem 1rem; text-align: center; }
.name { font-size: .86rem; color: $letts-canela; font-weight: 700; }
.close { position: absolute; inset: .6rem .6rem auto auto; width: 44px; height: 44px; border-radius: 50%; }
h2 { margin: 1rem auto; font: 800 clamp(1.65rem, 6vw, 2rem)/1.1 $font-sans; letter-spacing: -.045em; }
.price { font-size: 1rem; }
.price strong { font-size: 1.4rem; }
.detail { margin: .85rem auto 1.3rem; max-width: 33ch; font-size: .92rem; }
.choose, .skip { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 48px; font-weight: 700; border-radius: 2rem; }
.choose { background: $letts-cacao; color: white; }
.skip { margin-top: .45rem; font-size: .9rem; }
:focus-visible { outline: 2px solid $letts-canela; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .alternative[open] { animation: letts-enter .3s var(--letts-ease); }
  .alternative[open]::backdrop { animation: dim .25s ease; }
  .choose:hover { background: $letts-canela; }
}
@keyframes dim { from { opacity: 0; } }
</style>
