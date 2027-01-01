<script setup lang="ts">
/** Paso final: plan recomendado, cupón, las dos casillas de consentimiento y el pago. */
import { computed, ref } from 'vue'
import { EVERY, PLAN_COPY, COACHING_START } from '@/config/coaching'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'
import { TOTAL, useCoachingIntake } from '../useCoachingIntake'

const {
  basics, suggestedPlan, status, reload, presaleOnly, deadlineLabel, afterLabel, prices, regular, money,
  coupon, couponUntil, bonusDays, isPresale, hasCoupon, finalPrice, available, plan, box, acceptedTerms, acceptedRecurring, trialAvailable, trial,
  error, resumed, sending, selectedPlanCopy, setHeading, goTo, preparePayment,
} = useCoachingIntake()

const termsBox = ref<HTMLInputElement | null>(null)
const recurringBox = ref<HTMLInputElement | null>(null)
const pay = () => preparePayment({ terms: termsBox.value, recurring: recurringBox.value })

/** Fin de la prueba: hoy + 7 días. El servidor usa la hora de la confirmación. */
const trialEnd = computed(() => {
  const d = new Date(Date.now() + 7 * 86_400_000)
  return d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long' })
})
</script>

<template>
  <div class="intake__form">
    <h2 :ref="setHeading" tabindex="-1">Tu plan, {{ basics.name.split(' ')[0] }}.</h2>
    <p v-if="status === 'loading'" role="status" class="checking" aria-label="Verificando planes"></p>
    <p v-else-if="status === 'error'" role="alert">No se pudo verificar el precio. <button type="button" class="ghost-link" @click="reload">Reintentar</button></p>
    <template v-else>
      <p v-if="suggestedPlan && !presaleOnly" class="intake__lead">
        Según tus respuestas te recomendamos el plan <strong>{{ PLAN_COPY.find((p) => p.id === suggestedPlan)?.name }}</strong>. Puedes elegir otro.
      </p>
      <div v-if="presaleOnly" class="only" role="note">
        <p class="only__tag">Solo por preventa · hasta el {{ deadlineLabel }}</p>
        <p>El precio especial termina a las 23:59, hora de Ecuador continental. Desde el {{ afterLabel }} se aplican los precios normales a las nuevas compras.</p>
        <p>Pagas hoy el plan completo. Si compras antes del {{ COACHING_START }}, tus meses cuentan desde ese día.</p>
      </div>
      <div v-if="coupon && !presaleOnly" class="coupon" role="note">
        <p class="coupon__tag">Tu cupón · {{ coupon.percent }}% de descuento</p>
        <p class="coupon__code">{{ coupon.code }}</p>
        <p>Válido hasta el {{ couponUntil }}. Solo se aplica a planes sin precio de preventa.</p>
      </div>
      <fieldset class="question">
        <legend class="visually-hidden">Elige tu plan</legend>
        <div class="options">
          <template v-for="p in PLAN_COPY" :key="p.id">
            <input :id="`plan-${p.id}`" v-model="plan" type="radio" class="visually-hidden" name="plan" :value="p.id" :disabled="!available[p.id]" />
            <label :for="`plan-${p.id}`" class="option option--plan">
              <span>{{ p.name }}<em v-if="(p.id === suggestedPlan || (suggestedPlan && !available[suggestedPlan] && p.id === 'semester')) && available[p.id]"> · recomendado</em><small v-if="bonusDays[p.id]" class="option__presale">1 semana extra de regalo</small><small v-else-if="isPresale(p.id)" class="option__presale">Preventa · ahorras {{ money(regular[p.id] - prices[p.id]) }}</small><small v-else-if="!available[p.id]" class="option__presale option__presale--off">Se abre después de la preventa</small></span>
              <strong><s v-if="hasCoupon(p.id) || (isPresale(p.id) && !bonusDays[p.id])" class="option__was">{{ money(isPresale(p.id) ? regular[p.id] : prices[p.id]) }}</s> {{ money(finalPrice(p.id)) }} <small>{{ p.period }}</small></strong>
            </label>
          </template>
        </div>
      </fieldset>

      <fieldset v-if="!box && trialAvailable" class="question trial">
        <legend class="trial__legend">¿Cómo quieres empezar?</legend>
        <div class="options">
          <input id="start-trial" v-model="trial" type="radio" class="visually-hidden" name="start" :value="true" />
          <label for="start-trial" class="option option--plan">
            <span>7 días gratis<small class="option__presale">Se solicita anular la verificación de tarjeta el mismo día</small></span>
            <strong>$1 <small>verificación</small></strong>
          </label>
          <input id="start-now" v-model="trial" type="radio" class="visually-hidden" name="start" :value="false" />
          <label for="start-now" class="option option--plan">
            <span>Empezar pagando hoy</span>
            <strong>{{ money(finalPrice(plan)) }} <small>hoy</small></strong>
          </label>
        </div>
        <p v-if="trial" class="trial__note letts-change">
          Tienes acceso completo hasta el <strong>{{ trialEnd }}</strong>. Ese día se cobra <strong>{{ money(finalPrice(plan)) }}</strong>
          y se renueva {{ EVERY[plan] }}. Cancela antes desde tu cuenta y no pagas nada.
        </p>
      </fieldset>

      <div v-if="!box" class="terms">
        <input id="f-terms" ref="termsBox" v-model="acceptedTerms" type="checkbox" name="acceptedTerms" required />
        <label for="f-terms">Acepto los <RouterLink :to="{ name: 'terms' }" target="_blank">términos y condiciones</RouterLink></label>
      </div>
      <div v-if="!box" class="terms">
        <input id="f-recurring" ref="recurringBox" v-model="acceptedRecurring" type="checkbox" name="acceptedRecurring" required />
        <label for="f-recurring">
          Autorizo que mi tarjeta quede guardada de forma segura en PayPhone y que se cobren automáticamente
          <strong :key="plan" class="letts-change">{{ money(finalPrice(plan)) }} {{ EVERY[plan] }}</strong><template v-if="trial">, empezando el {{ trialEnd }} al terminar mi prueba gratis,</template> para renovar mi asesoría hasta que la cancele.
          <template v-if="bonusDays[plan]"> Mi primer mes incluye siete días extra. Si compro antes del 11 de enero, la primera renovación será el 18 de febrero.</template>
          Te avisamos por correo antes de cada cobro y puedes cancelar cuando quieras desde tu cuenta (Pagos) o escribiendo a team@scarlettcordova.com.
        </label>
      </div>
      <p v-if="error" class="intake__error" role="alert">{{ error }}</p>
      <div v-if="!box" class="intake__actions">
        <button v-if="!resumed" type="button" class="ghost-link" @click="goTo(TOTAL)">← Atrás</button>
        <button type="button" class="solid-link" :disabled="sending" @click="pay">
          {{ sending ? 'Abriendo pago…' : trial ? 'Empezar mis 7 días gratis' : `Pagar ${money(finalPrice(plan))}` }} <span aria-hidden="true">→</span>
        </button>
      </div>
      <div v-else class="intake__pay" role="status">
        <p v-if="trial">Verificación de tarjeta · <strong>$1 USD con solicitud de anulación hoy</strong> · prueba gratis hasta el {{ trialEnd }} · luego {{ money(finalPrice(plan)) }} {{ EVERY[plan] }}</p>
        <p v-else>Asesoría {{ selectedPlanCopy.name }} · <strong>{{ money(box.displayAmount) }} USD</strong> · {{ selectedPlanCopy.note }} · se renueva {{ EVERY[plan] }}</p>
        <PayphoneBox :key="box.clientTransactionId" :config="box" @error="error = $event" />
        <small>Para renovar automáticamente, paga con Visa o Mastercard en PayPhone.</small>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/form';
@use '../styles/options';

.intake {
  &__lead { color: rgba($ink, .75); }
  &__pay { display: flex; flex-direction: column; gap: 1rem; small { color: rgba($ink, .74); font-size: .8rem; } }
}
.only { background: rgba($orange, .1); border-radius: 20px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .4rem; font-size: .95rem;
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; color: $orange; } strong { color: $ink; } }
.coupon { background: $ink; color: $paper; border-radius: 20px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .35rem;
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; color: $lime; }
  &__code { font-family: $display; font-weight: 900; font-size: 1.6rem; letter-spacing: .02em; }
  p:last-child { font-size: .88rem; color: rgba($paper, .8); } }
.checking { height: 15rem; background: rgba($lpb-cafe,.08); border-radius: 18px; }
.trial { display: flex; flex-direction: column; gap: .6rem; border: 0; padding: 0; margin: 0;
  &__legend { font-family: $display; font-weight: 800; font-size: .72rem; text-transform: uppercase; letter-spacing: .1em; color: $orange; margin-bottom: .2rem; }
  &__note { background: rgba($lime, .16); border-radius: 16px; padding: .8rem 1rem; font-size: .9rem; line-height: 1.5; color: rgba($ink, .8); strong { color: $ink; } } }
.terms { display: flex; align-items: flex-start; gap: .65rem; font-size: .95rem;
  // Arriba y no centrada: la casilla de renovación tiene un texto de varias líneas.
  input { width: 24px; height: 24px; flex-shrink: 0; margin-top: .6rem; accent-color: $orange; }
  label { padding-block: .6rem; } a { text-decoration: underline; text-underline-offset: 3px; font-weight: 600; } }
</style>
