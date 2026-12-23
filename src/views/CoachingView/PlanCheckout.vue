<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { EVERY, MONTHS, hasWelcome, PLAN_COPY, type PlanId } from '@/config/coaching'
import { registeredVisit } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'
import { COUNTRIES, countryByCode, emailSuggestion, guessCountry } from '@/config/countries'
import { coachingService } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import PlanWelcome from '@/components/coaching/PlanWelcome.vue'
import PresaleReminder from '@/components/presale/PresaleReminder.vue'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'

const { prices, regular, status, reload, available, money, isPresale, deadlineLabel, afterLabel } = usePresale()
const route = useRoute()
const selection = computed(() => ({
  name: 'coaching',
  query: { planes: '1', ...Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
    /^(utm_(source|medium|campaign|term|content|id)|fbclid)$/.test(k) && typeof v === 'string')) },
}))
const { plan } = defineProps<{ plan: PlanId }>()
const choice = computed(() => PLAN_COPY.find(p => p.id === plan)!)
const firstInput = ref<HTMLInputElement>()
function showDetails() {
  firstInput.value?.focus({ preventScroll: true })
  firstInput.value?.scrollIntoView({
    block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
const name = ref('')
const email = ref('')
const city = ref('')
const countryName = ref(countryByCode(guessCountry()).name)
const country = computed(() => COUNTRIES.find(c => c.name.toLowerCase() === countryName.value.toLowerCase()))
const correction = computed(() => emailSuggestion(email.value))
const terms = ref(false)
const renew = ref(false)
const sending = ref(false)
const error = ref('')
const box = ref<PaymentBoxConfig>()
const paymentTitle = ref<HTMLElement>()
const price = computed(() => money(prices.value[plan]))

watch([price, () => available.value[plan], () => isPresale(plan)], () => {
  if (renew.value || box.value) error.value = 'La oferta cambió. Revisa el nuevo importe y vuelve a autorizar el pago.'
  box.value = undefined
  renew.value = false
})
async function pay() {
  if (sending.value || box.value || status.value !== 'ready' || !available.value[plan]) return
  if (!terms.value || !renew.value) return
  if (!country.value) {
    error.value = 'Elige un país de la lista.'
    return
  }
  sending.value = true
  error.value = ''
  const expectedPrice = prices.value[plan]
  try {
    const { data } = await coachingService.buyPlan({
      name: name.value, email: email.value.toLowerCase(), country: country.value.name, city: city.value,
      plan, expectedPrice, visitId: registeredVisit(), acceptedTerms: terms.value, acceptedRecurring: renew.value, trial: false,
    })
    if (data.data.amount !== Math.round(expectedPrice * 100) || data.data.accessMonths !== MONTHS[plan] ||
        expectedPrice !== prices.value[plan] || !renew.value || !available.value[plan]) {
      throw new Error('El importe cambió. Vuelve a consultar el plan antes de pagar.')
    }
    box.value = data.data
    await nextTick()
    paymentTitle.value?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (typeof fbq !== 'undefined') {
      if (data.data.isNewUser) fbq('track', 'Lead', { content_name: choice.value.name })
      fbq('track', 'InitiateCheckout', { value: expectedPrice, currency: 'USD', content_name: 'Asesoría ' + choice.value.name, content_ids: [plan] })
    }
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
    <div class="inner" :class="{ guided: hasWelcome(plan) && !box }">
      <RouterLink class="back" :to="selection"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Cambiar de plan</RouterLink>
      <div class="heading">
        <h1>{{ choice.name }}</h1>
        <strong v-if="status === 'ready' && available[plan]"><small v-if="isPresale(plan)">Preventa</small>{{ price }} USD {{ choice.period }}</strong>
      </div>
      <p v-if="status === 'ready' && available[plan] && isPresale(plan)" class="deadline">
        <strong>Preventa hasta el {{ deadlineLabel }} a las 23:59</strong> (Ecuador continental).
        Desde el {{ afterLabel }}, las nuevas compras cuestan {{ money(regular[plan]) }}.
      </p>
      <div v-if="status === 'loading'" role="status" aria-label="Verificando precio" class="placeholder"></div>
      <p v-else-if="status === 'error'" role="alert">No se pudo verificar el precio. <button @click="reload">Volver a intentar</button></p>
      <p v-else-if="!available[plan]">Este plan no está disponible. <RouterLink to="/asesorias">Ver otros planes</RouterLink></p>
      <div v-else-if="box" class="payment">
        <h2 ref="paymentTitle" tabindex="-1">Paga {{ price }} con PayPhone</h2>
        <p>Tu cuenta quedará vinculada a <strong>{{ email }}</strong>. Ahí recibirás el acceso para completar tu cuestionario.</p>
        <PayphoneBox :config="box" />
        <button @click="box = undefined; renew = false">Corregir mis datos</button>
      </div>
      <form v-else id="vip-checkout" @submit.prevent="pay">
        <PlanWelcome v-if="hasWelcome(plan)" :plan="plan" stage="checkout" @skip="showDetails" />
        <fieldset :disabled="sending">
          <legend v-if="hasWelcome(plan)">Tus datos de acceso</legend>
          <div class="pair">
            <label>Nombre y apellido<input id="vip-name" ref="firstInput" v-model.trim="name" required minlength="2" maxlength="100" autocomplete="name" /></label>
            <label>Correo de tu cuenta<input id="vip-email" v-model.trim="email" required type="email" autocomplete="email" maxlength="150" aria-describedby="email-info" /></label>
          </div>
          <button v-if="correction" type="button" @click="email = correction">¿Usar {{ correction }}?</button>
          <p id="email-info"><strong>El correo con el que pagas será el de tu cuenta.</strong> Te enviaremos el acceso ahí. El cuestionario viene después del pago.</p>
          <PresaleReminder v-if="plan !== 'monthly' && isPresale(plan)" :plan="plan" :email="email" />
          <div class="pair location">
            <label>País<input id="vip-country" v-model.trim="countryName" required list="countries" autocomplete="country-name" /></label>
            <datalist id="countries"><option v-for="c in COUNTRIES" :key="c.code" :value="c.name" /></datalist>
            <label>Ciudad<input id="vip-city" v-model.trim="city" required maxlength="80" autocomplete="address-level2" list="cities" /></label>
            <datalist id="cities"><option v-for="c in country?.cities" :key="c" :value="c" /></datalist>
          </div>
          <label class="check"><input id="vip-terms" v-model="terms" type="checkbox" required /><span>Acepto los <RouterLink to="/terminos" target="_blank">términos y condiciones</RouterLink>.</span></label>
          <label class="check"><input id="vip-renew" v-model="renew" type="checkbox" required /><span>Autorizo a PayPhone a cobrar <strong>{{ price }} USD hoy</strong>, guardar mi tarjeta y renovar el plan por <strong>{{ price }} USD {{ EVERY[plan] }}</strong> al terminar cada periodo.<template v-if="isPresale(plan)"> Si compro antes del 11 de enero de 2027, mis meses cuentan desde ese día.</template> Puedo cancelar la renovación en Mi cuenta → Pagos.</span></label>
          <p v-if="error" role="alert">{{ error }} <RouterLink to="/login">Entrar a mi cuenta</RouterLink></p>
          <button class="submit" type="submit">{{ sending ? 'Preparando pago…' : 'Continuar al pago de ' + price }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
        </fieldset>
      </form>
      <p class="login">¿Ya pagaste? <RouterLink to="/app/cuestionario">Completa tu cuestionario</RouterLink></p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.checkout { min-height: 100svh; background: $lpb-crema; color: $lpb-cafe; padding: .5rem 18px 2rem; }
.deadline { padding: .8rem 1rem; margin-bottom: 1rem; border-left: 4px solid $lpb-aqua; background: white; line-height: 1.45; }
.inner { max-width: 610px; margin: auto; font-size: .9rem; overflow-wrap: anywhere; }
.guided form { display: grid; gap: 1.5rem; align-items: start; }
legend { font: 600 1.6rem/1.1 $font-display; letter-spacing: -.035em; margin-bottom: .85rem; }
@media(min-width: 960px) {
  .inner.guided { max-width: 1120px; }
  .guided form { grid-template-columns: 1fr 1fr; gap: clamp(2rem, 4vw, 4rem); }
  .guided fieldset { padding-top: .5rem; }
}
.back, .heading, .pair, .check, .submit { display: flex; align-items: center; gap: .7rem; }
.back { min-height: 44px; font-weight: 650; width: fit-content; font-size: .82rem; }
.heading { justify-content: space-between; margin: .5rem 0 1.2rem; flex-wrap: wrap; }
h1 { font: 600 clamp(2rem, 7vw, 2.9rem)/1 $font-display; letter-spacing: -.05em; }
.heading strong { font-size: 1rem; }
.heading small { display: block; font-size: .75rem; color: #215f5c; }
fieldset { min-width: 0; border: 0; }
form > fieldset, .payment { display: flex; flex-direction: column; gap: .9rem; }
label:not(.check) { font-size: .84rem; font-weight: 700; }
.pair { align-items: stretch; }
.pair label { flex: 1; min-width: 0; }
.pair:first-of-type { flex-direction: column; }
input { font: inherit; accent-color: $lpb-cafe; }
input:not([type=checkbox]) { margin-top: .3rem; border: 1px solid $lpb-muted; border-radius: 12px; padding: .65rem .75rem; background: white; min-height: 46px; width: 100%; font-size: 1rem; font-weight: 450; color: $lpb-cafe; }
input[type=checkbox] { flex: none; width: 19px; height: 19px; }
.check { min-height: 44px; font-size: .86rem; align-items: flex-start; padding: .3rem 0; cursor: pointer; }
.login { text-align: center; margin-top: 1rem; }
#email-info { background: $lpb-aqua-soft; padding: .75rem; border-radius: 12px; font-size: .85rem; }
a:not(.back), button:not(.submit) { text-decoration: underline; text-underline-offset: .17em; font-weight: 700; }
.submit { justify-content: center; font-weight: 700; padding: 1rem; background: $lpb-cafe; color: white; border-radius: 99px; min-height: 54px; }
.submit:hover { background: $lpb-muted; }
[role=alert] { color: #8d2828; }
:focus-visible { outline: 3px solid $lpb-cafe; outline-offset: 3px; }
.placeholder { height: 240px; background: $lpb-aqua-soft; border-radius: 18px; }
@media (prefers-reduced-motion: no-preference) {
  .back i, .submit { transition: translate .18s, scale .14s; }
  .back:is(:hover, :focus-visible) i { translate: -4px; }
  .submit:active { scale: .975; }
  .payment, form { animation: step-in .24s ease-out; }
}
@keyframes step-in {
  from { opacity: .72; translate: 0 10px; }
}
@media(max-width: 589px) {
  .heading { margin-block: .25rem .75rem; }
  form > fieldset { gap: .55rem; }
  .pair:first-of-type { gap: .5rem; }
  .check { padding-block: .2rem; }
  #email-info { padding: .625rem; }
}
@media(min-width: 590px) {
  .checkout { padding-inline: 2rem; }
  .pair:first-of-type { flex-direction: row; }
  .inner { padding-top: 1rem; }
}
</style>
