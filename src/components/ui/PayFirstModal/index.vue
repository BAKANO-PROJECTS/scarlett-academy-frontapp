<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useOffers } from '@/views/Presale/useOffers'
import type { PlanId } from '@/config/coaching'
import PaymentTrust from '@/components/presale/PaymentTrust.vue'
import CoachPortrait from '@/views/Presale/CoachPortrait.vue'

const props = defineProps<{ section: string }>()
const emit = defineEmits<{ cancel: []; confirm: [plan: PlanId] }>()
const dialog = ref<HTMLDialogElement>()
const selected = ref<PlanId>('quarterly')
const { plans, status, prices, regular, bonusDays, money, perMonth, isPresale, deadlineLabel, reload, track } = useOffers()
const plan = computed(() => plans.value.find(item => item.id === selected.value) ?? plans.value[0])
const message = computed(() => {
  if (props.section === 'training-progress') return 'Registra tus pesos y repeticiones para ver cómo avanzas en cada sesión.'
  if (props.section === 'training-session') return 'Sigue mis videos y entrena paso a paso con tus series y descansos.'
  return 'Elige tu plan y te preparo una rutina de 4 semanas para casa o gimnasio.'
})
let confirmed = false
let overflow = ''
onMounted(() => {
  overflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  dialog.value?.showModal()
})
onBeforeUnmount(() => {
  dialog.value?.close()
  document.documentElement.style.overflow = overflow
})

function continueToPayment() {
  if (!plan.value || status.value !== 'ready' || confirmed) return
  confirmed = true
  track(plan.value.id)
  dialog.value?.close()
  emit('confirm', plan.value.id)
}
</script>

<template>
  <dialog ref="dialog" class="join" aria-labelledby="join-title" aria-describedby="join-message"
    @click.self="dialog?.close()" @close="!confirmed && emit('cancel')">
    <div class="panel">
      <div class="portrait"><CoachPortrait /></div>
      <div class="content">
        <button class="close" type="button" aria-label="Cerrar" autofocus @click="dialog?.close()">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <h2 id="join-title">¿Entrenamos <em>juntas?</em></h2>
        <p id="join-message">{{ message }}</p>
        <template v-if="status === 'ready' && plan">
          <fieldset>
            <legend>Elige tu plan</legend>
            <label v-for="item in plans" :key="item.id" :class="{ selected: item.id === plan.id }">
              <input type="radio" name="letts-plan" :value="item.id" :checked="item.id === plan.id"
                @change="selected = item.id" />
              <span>{{ item.benefit }}</span>
              <strong>{{ money(prices[item.id]) }}</strong>
            </label>
          </fieldset>
          <div class="summary" aria-live="polite">
            <div :key="plan.id" class="letts-change">
              <p><strong>{{ plan.tagline }}</strong></p>
              <p>{{ plan.includes.join(' · ') }}</p>
              <p v-if="bonusDays[plan.id]"><strong>{{ bonusDays[plan.id] }} días extra de regalo</strong> en tu primer mes.</p>
              <p v-else-if="isPresale(plan.id)">
                <strong>Ahorras {{ money(regular[plan.id] - prices[plan.id]) }}</strong> hasta el {{ deadlineLabel }}.
                {{ perMonth(plan.id) }} al mes.
              </p>
              <p v-else>{{ money(prices[plan.id]) }} por {{ plan.duration }}.</p>
            </div>
          </div>
          <button class="continue" type="button" @click="continueToPayment">
            Continuar al pago · {{ money(prices[plan.id]) }} USD
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
          <PaymentTrust />
          <p class="fine">Renovación automática. Cancela cuando quieras.</p>
        </template>
        <p v-else-if="status === 'loading'" class="loading" role="status">Consultando los planes…</p>
        <div v-else role="alert" class="loading">
          <p>No pudimos consultar los planes.</p>
          <button type="button" class="continue" @click="reload">Volver a intentar</button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style lang="scss" scoped>
.join {
  margin: auto;
  padding: 0;
  border: 0;
  width: min(94vw, 490px);
  max-width: none;
  max-height: 92dvh;
  overscroll-behavior: contain;
  background: $lpb-crema;
  color: $letts-cacao;
  border-radius: 1.5rem;
  box-shadow: 0 22px 90px rgba($letts-cacao, .28);
  font: 500 1rem/1.45 $font-sans;
  &::backdrop { background: rgba($letts-cacao, .48); backdrop-filter: blur(5px); }
}
.panel { position: relative; }
.portrait {
  position: relative;
  overflow: hidden;
  height: clamp(94px, 18dvh, 150px);
  background: $letts-cacao;
  :deep(.photo) { width: 100%; top: 0; height: 100%; right: 0; mask-image: none; }
  :deep(.photo img) { width: 100%; height: 100%; top: 0; object-position: 50% 26%; mask-image: none; }
  :deep(.controls) { display: none; }
}
.content { padding: 1.1rem clamp(1rem, 4vw, 1.7rem) 1.3rem; }
.close {
  position: absolute;
  inset: .65rem .65rem auto auto;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: $lpb-crema;
  color: $letts-cacao;
  font-size: 1.15rem;
}
h2 { font: 800 clamp(1.85rem, 5vw, 2.45rem)/1.08 $font-sans; letter-spacing: -.05em; }
em { color: $letts-canela; font-style: normal; }
#join-message { font-size: .95rem; margin: .55rem 0 1rem; text-wrap: pretty; }
fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .55rem; border: 0; padding: 0; min-width: 0; }
legend { font-weight: 750; font-size: .9rem; margin-bottom: .6rem; }
label {
  position: relative;
  border-radius: .9rem;
  border: 1px solid $letts-rubor;
  padding: .62rem .75rem;
  background: white;
  font-weight: 650;
  font-size: .87rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: .1rem;
  &.selected { color: $lpb-crema; background: $letts-cacao; border-color: $letts-cacao; }
  strong { font-size: 1.25rem; line-height: 1.3; }
  input { position: absolute; top: .68rem; right: .6rem; accent-color: $letts-canela; width: 17px; height: 17px; }
  &:focus-within { outline: 2px solid $letts-canela; outline-offset: 2px; }
}
.summary { margin: .95rem 0; font-size: .91rem; min-height: 4rem; }
.summary p + p { margin-top: .3rem; color: $letts-canela; }
.continue {
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: center;
  gap: .6rem;
  border-radius: 3rem;
  background: $letts-cacao;
  color: white;
  padding: .75rem .4rem;
  min-height: 52px;
  font-weight: 750;
  font-size: .95rem;
}
.payment-trust { margin-top: .85rem; }
.fine { font-size: .82rem; text-align: center; color: $letts-canela; margin-top: .5rem; }
.loading { display: grid; gap: 1rem; align-content: center; min-height: 16rem; text-align: center; }
button:focus-visible { outline: 3px solid $letts-canela; outline-offset: 3px; }
@media (min-width: 820px) {
  .join { width: min(90vw, 830px); }
  .panel { display: grid; grid-template-columns: 38% minmax(0, 1fr); }
  .portrait { height: auto; }
  .portrait :deep(.photo img) { object-position: center 12%; }
  .portrait :deep(canvas) { width: 90%; right: -22%; height: 100%; top: 0; }
  .content { padding: 2.3rem 2rem 1.8rem; }
  .close { background: $letts-piel; }
  .summary { min-height: 4.9rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .join[open] { animation: letts-enter .32s var(--letts-ease); }
  label, .continue { transition: background .2s, color .2s, scale .16s; }
  .continue:hover { background: $letts-canela; }
  .continue:active, label:active { scale: .98; }
  .continue i { transition: translate .2s; }
  .continue:hover i { translate: 3px; }
}
</style>
