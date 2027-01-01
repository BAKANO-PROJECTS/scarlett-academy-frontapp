<script setup lang="ts">
import { openCheckout } from '@/services/academyMeta'
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { EVERY, MONTHS, PLAN_COPY, type PlanId } from '@/config/coaching'
import { campaignOrigin, registeredVisit } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'
import AppSelect from '@/components/ui/AppSelect.vue'
import { countryOptions, cityOptions, countryByCode, emailSuggestion, guessCountry } from '@/config/countries'
import { coachingService } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import PresaleReminder from '@/components/presale/PresaleReminder.vue'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'

const { prices, regular, status, reload, available, bonusDays, money, isPresale, deadlineLabel, afterLabel } = usePresale()
const route = useRoute()
const selection = computed(() => ({
  name: 'coaching',
  query: { planes: '1', ...Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
    /^(utm_(source|medium|campaign|term|content|id)|fbclid|enfoque)$/.test(k) && typeof v === 'string')) },
}))
const { plan } = defineProps<{ plan: PlanId }>()
const choice = computed(() => PLAN_COPY.find(p => p.id === plan)!)
const name = ref('')
const email = ref('')
const city = ref('')
const countryCode = ref(guessCountry())
const country = computed(() => countryByCode(countryCode.value))
const cities = computed(() => cityOptions(country.value))
watch(countryCode, () => { city.value = '' })
const correction = computed(() => emailSuggestion(email.value))
const terms = ref(false)
const renew = ref(false)
const sending = ref(false)
const error = ref('')
const box = ref<PaymentBoxConfig>()
const paymentTitle = ref<HTMLElement>()
const price = computed(() => money(prices.value[plan]))

watch([price, () => bonusDays.value[plan], () => available.value[plan], () => isPresale(plan)], () => {
  if (renew.value || box.value) error.value = 'La oferta cambió. Revisa el nuevo importe y vuelve a autorizar el pago.'
  box.value = undefined
  renew.value = false
})
async function pay() {
  if (sending.value || box.value || status.value !== 'ready' || !available.value[plan]) return
  if (!terms.value || !renew.value) return
  if (!city.value.trim()) {
    error.value = 'Escribe tu ciudad.'
    document.getElementById('vip-city')?.focus()
    return
  }
  sending.value = true
  error.value = ''
  const expectedPrice = prices.value[plan]
  const expectedBonusDays = bonusDays.value[plan]
  try {
    const { data } = await coachingService.buyPlan({
      name: name.value, email: email.value.toLowerCase(), country: country.value.name, city: city.value.trim(),
      origin: campaignOrigin(route.query),
      plan, expectedPrice, expectedBonusDays, visitId: registeredVisit(), acceptedTerms: terms.value, acceptedRecurring: renew.value, trial: false,
    })
    if (data.data.amount !== Math.round(expectedPrice * 100) || data.data.accessMonths !== MONTHS[plan] ||
        (data.data.bonusDays ?? 0) !== expectedBonusDays || expectedBonusDays !== bonusDays.value[plan] ||
        expectedPrice !== prices.value[plan] || !renew.value || !available.value[plan]) {
      throw new Error('El importe cambió. Vuelve a consultar el plan antes de pagar.')
    }
    box.value = data.data
    await nextTick()
    paymentTitle.value?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    openCheckout(data.data.metaCheckoutId, plan, expectedPrice)
  } catch (err: unknown) {
    const e = err as { message?: string, status?: number }
    error.value = e.message || 'No pudimos iniciar el pago. Intenta de nuevo.'
    if (e.status === 409) {
      renew.value = false
      await reload()
    }
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="checkout">
    <div class="inner">
      <div class="checkout-nav">
        <RouterLink class="back" :to="selection"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Cambiar de plan</RouterLink>
        <BrandWordmark dark size="sm" />
      </div>
      <div class="heading">
        <h1>{{ choice.name }}</h1>
        <strong v-if="status === 'ready' && available[plan]"><small v-if="isPresale(plan)">Preventa</small>{{ price }} USD {{ choice.period }}</strong>
      </div>
      <p v-if="status === 'ready' && available[plan] && isPresale(plan) && !box" class="deadline">
        <strong>Preventa hasta el {{ deadlineLabel }} · 23:59 en Ecuador</strong>
        <span v-if="bonusDays[plan]">1 mes + 7 días extra. Empezamos el 11 de enero.</span>
        <span v-else>Precio normal desde el {{ afterLabel }} · {{ money(regular[plan]) }}</span>
      </p>
      <div v-if="status === 'loading'" role="status" aria-label="Verificando precio" class="placeholder"></div>
      <p v-else-if="status === 'error'" role="alert">No se pudo verificar el precio. <button @click="reload">Volver a intentar</button></p>
      <p v-else-if="!available[plan]">Este plan no está disponible. <RouterLink to="/asesorias">Ver otros planes</RouterLink></p>
      <div v-else-if="box" class="payment">
        <h2 ref="paymentTitle" tabindex="-1">Paga {{ price }} con PayPhone</h2>
        <p>Tu cuenta quedará vinculada a <strong>{{ email }}</strong>. Ahí recibirás el acceso para completar tu cuestionario.</p>
        <p v-if="box.bonusDays">Tu primer mes cuenta desde el 11 de enero e incluye 7 días extra.</p>
        <p>Usa Visa o Mastercard. Puedes cancelar la renovación cuando quieras en Mi cuenta → Pagos y conservar el acceso hasta el final del período pagado.</p>
        <PayphoneBox :config="box" />
        <button @click="box = undefined; renew = false">Corregir mis datos</button>
      </div>
      <form v-else id="vip-checkout" @submit.prevent="pay">
        <fieldset :disabled="sending">
          <div class="pair">
            <label>Nombre y apellido<input id="vip-name" v-model.trim="name" required minlength="2" maxlength="100" autocomplete="name" /></label>
            <label>Correo para recibir tu acceso<input id="vip-email" v-model.trim="email" required type="email" autocomplete="email" maxlength="150" aria-describedby="email-info" /></label>
          </div>
          <button v-if="correction" class="letts-change" type="button" @click="email = correction">¿Usar {{ correction }}?</button>
          <p id="email-info">Después de pagar, completa 5 pasos y recibe tu rutina de 4 semanas.</p>
          <div class="pair location">
            <div>
              <label for="vip-country">País</label>
              <AppSelect id="vip-country" :model-value="countryCode" :options="countryOptions" :disabled="sending"
                @update:model-value="countryCode = String($event)" />
            </div>
            <div>
              <label for="vip-city">Ciudad</label>
              <AppSelect id="vip-city" :model-value="city" :options="cities" editable required :disabled="sending"
                :maxlength="80" autocomplete="address-level2" placeholder="Escribe tu ciudad" @update:model-value="city = String($event)" />
            </div>
          </div>
          <label class="check"><input id="vip-terms" v-model="terms" type="checkbox" required /><span>Acepto los <RouterLink to="/terminos" target="_blank">términos y condiciones</RouterLink>.</span></label>
          <label class="check">
            <input id="vip-renew" v-model="renew" type="checkbox" required aria-describedby="cancel-info" />
            <span>
              Autorizo a PayPhone a cobrar <strong>{{ price }} USD hoy</strong>, guardar mi tarjeta y renovar automáticamente por <strong>{{ price }} USD {{ EVERY[plan] }}</strong>.
              <template v-if="bonusDays[plan]"> Si compro antes del 11 de enero, el próximo cobro será el 18 de febrero de 2027.</template>
              <template v-else-if="isPresale(plan)"> Si compro antes del 11 de enero de 2027, mis meses cuentan desde ese día.</template>
            </span>
          </label>
          <p id="cancel-info">Cancela antes del próximo cobro en <strong>Mi cuenta → Pagos</strong>. Conservas el acceso pagado.</p>
          <p v-if="error" role="alert" class="letts-change">{{ error }} <RouterLink to="/login">Entrar a mi cuenta</RouterLink></p>
          <button class="submit" type="submit">{{ sending ? 'Preparando pago…' : 'Pagar ' + price + ' con PayPhone' }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
          <p class="card-note">Usa Visa o Mastercard en PayPhone.</p>
          <PresaleReminder :plan="plan" :email="email" />
        </fieldset>
      </form>
      <p class="login">¿Ya pagaste? <RouterLink to="/app/cuestionario">Completa tu cuestionario</RouterLink></p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.checkout { min-height: 100svh; background: $letts-piel; color: $lpb-cafe; padding: .5rem 18px 2rem; }
.checkout-nav { display: flex; align-items: center; justify-content: space-between; gap: .6rem; padding-block: .25rem; }
.deadline { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem 1rem; font-size: .81rem; margin-bottom: 1rem; line-height: 1.45; }
.inner { max-width: 610px; margin: auto; font-size: .9rem; overflow-wrap: anywhere; }
.back, .heading, .pair, .check, .submit { display: flex; align-items: center; gap: .7rem; }
.back { min-height: 44px; font-weight: 650; width: fit-content; font-size: .82rem; }
.heading { justify-content: space-between; margin: .5rem 0 1.2rem; flex-wrap: wrap; }
h1 { font: 800 clamp(2rem, 7vw, 2.9rem)/1 $font-sans; letter-spacing: -.05em; }
.heading strong { font-size: 1rem; }
.heading small { display: block; font-size: .75rem; color: $letts-canela; }
fieldset { min-width: 0; border: 0; }
form > fieldset, .payment { display: flex; flex-direction: column; gap: .9rem; }
label:not(.check) { font-size: .84rem; font-weight: 700; }
.pair { align-items: stretch; }
.pair label { flex: 1; min-width: 0; }
.pair:first-child { flex-direction: column; }
.location > div { flex: 1; min-width: 0; }
.location .app-select { margin-top: .3rem; }
.location :deep(.app-select__trigger) { min-height: 48px; padding: .6rem .75rem; border-radius: 12px; }
input { font: inherit; accent-color: $lpb-cafe; }
input:not([type=checkbox]) { margin-top: .3rem; border: 1px solid $lpb-muted; border-radius: 12px; padding: .65rem .75rem; background: white; min-height: 46px; width: 100%; font-size: 1rem; font-weight: 450; color: $lpb-cafe; }
input[type=checkbox] { flex: none; width: 21px; height: 21px; }
.check { min-height: 44px; font-size: .86rem; align-items: flex-start; padding: .3rem 0; cursor: pointer; }
.check input { margin: .1rem 0 0; }
.login { text-align: center; margin-top: 1rem; }
#email-info, .card-note { font-size: .82rem; }
#cancel-info { font-size: .85rem; line-height: 1.45; text-wrap: pretty; }
#cancel-info strong { color: $letts-canela; }
a:not(.back), button:not(.submit) { text-decoration: underline; text-underline-offset: .17em; font-weight: 700; }
.submit { justify-content: center; font-weight: 700; padding: 1rem; background: $lpb-cafe; color: white; border-radius: 99px; min-height: 54px; }
.submit:hover { background: $lpb-muted; }
[role=alert] { color: #8d2828; }
:focus-visible { outline: 3px solid $lpb-cafe; outline-offset: 3px; }
.placeholder { height: 240px; background: $lpb-aqua-soft; border-radius: 18px; }
@media (prefers-reduced-motion: no-preference) {
  .back i, .submit { transition: translate .18s, scale .14s, background-color .2s; }
  .back:is(:hover, :focus-visible) i { translate: -4px; }
  .submit:active { scale: .975; }
  .payment, form { animation: step-in .24s ease-out; }
}
@keyframes step-in {
  from { opacity: .72; translate: 0 10px; }
}
@media(max-width: 589px) {
  .deadline { margin-bottom: .55rem; }
  .heading h1 { font-size: clamp(1.42rem, 6.3vw, 2rem); }
  .heading { gap: .35rem; align-items: baseline; }
  .heading small { display: inline; margin-right: .25rem; }
  .back { min-height: 44px; }
  .location { gap: .55rem; }
  .location > div:first-child { flex: 1.08; }
  .location :deep(.app-select__trigger) { padding-inline: .55rem; gap: .3rem; }
  .location :deep(.app-select__label) { font-size: .9rem; gap: .35rem; }
  .location :deep(.app-select__label small) { display: none; }
  .location :deep(.app-select__input) { font-size: 1rem; }
  .check, #cancel-info { line-height: 1.4; }
  .card-note { text-align: center; }
  .heading { margin-block: .25rem .75rem; }
  form > fieldset { gap: .55rem; }
  .pair:first-child { gap: .5rem; }
  .check { padding-block: .2rem; }
}
@media(min-width: 590px) {
  .checkout { padding-inline: 2rem; }
  .pair:first-child { flex-direction: row; }
  .location > div:first-child { flex: 1.18; }
  .inner { padding-top: 1rem; }
}
</style>
