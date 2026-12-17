<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { usePresale } from '@/composables/usePresale'
import { COUNTRIES, countryByCode, emailSuggestion, guessCountry } from '@/config/countries'
import { coachingService } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'

const { prices, status, reload, available, money } = usePresale()
const route = useRoute()
const name = ref('')
const email = ref('')
const city = ref('')
const countryName = ref(countryByCode(guessCountry()).name)
const country = computed(() => COUNTRIES.find(c => c.name.toLowerCase() === countryName.value.toLowerCase()))
const correction = computed(() => emailSuggestion(email.value))
const trial = ref(false)
const terms = ref(false)
const renew = ref(false)
const sending = ref(false)
const error = ref('')
const box = ref<PaymentBoxConfig>()
const paymentTitle = ref<HTMLElement>()
const price = computed(() => money(prices.value.annual))
const trialDate = computed(() => new Date(Date.now() + (trial.value ? 7 : 0) * 86400000)
  .toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' }))

watch([trial, price], () => { renew.value = false })
async function pay() {
  if (sending.value || box.value || status.value !== 'ready' || !available.value.annual) return
  if (!terms.value || !renew.value) return
  if (!country.value) {
    error.value = 'Elige un país de la lista.'
    return
  }
  sending.value = true
  error.value = ''
  const expectedPrice = prices.value.annual
  try {
    const { data } = await coachingService.buyAnnual({
      name: name.value, email: email.value.toLowerCase(), country: country.value.name, city: city.value,
      plan: 'annual', expectedPrice, acceptedTerms: terms.value, acceptedRecurring: renew.value, trial: trial.value,
    })
    if (data.data.amount !== Math.round((trial.value ? 1 : expectedPrice) * 100)) {
      throw new Error('El importe cambió. Vuelve a consultar el plan antes de pagar.')
    }
    box.value = data.data
    await nextTick()
    paymentTitle.value?.focus()
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (typeof fbq !== 'undefined') {
      if (data.data.isNewUser) fbq('track', 'Lead', { content_name: 'Anual VIP' })
      fbq('track', 'InitiateCheckout', { value: expectedPrice, currency: 'USD', content_name: 'Asesoría Anual VIP' })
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
  <section class="checkout" :class="{ framed: route.query.comprar !== 'annual' }">
    <div class="inner">
      <RouterLink class="back" to="/"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver a la oferta</RouterLink>
      <div class="heading">
        <h1>Anual VIP</h1>
        <strong v-if="status === 'ready' && available.annual">{{ price }} USD / año</strong>
      </div>
      <div v-if="status === 'loading'" role="status" aria-label="Verificando precio" class="placeholder"></div>
      <p v-else-if="status === 'error'" role="alert">No se pudo verificar el precio. <button @click="reload">Volver a intentar</button></p>
      <p v-else-if="!available.annual">El plan anual no está disponible. <RouterLink to="/asesorias">Ver otros planes</RouterLink></p>
      <div v-else-if="box" class="payment">
        <h2 ref="paymentTitle" tabindex="-1">{{ trial ? 'Verifica tu tarjeta por $1' : 'Paga ' + price + ' con PayPhone' }}</h2>
        <p>Tu cuenta quedará vinculada a <strong>{{ email }}</strong>. Ahí recibirás el acceso para completar tu cuestionario.</p>
        <p v-if="trial">Solicitaremos la anulación de $1. El {{ trialDate }} se cobran {{ price }} si no cancelas antes.</p>
        <PayphoneBox :config="box" />
        <button @click="box = undefined; renew = false">Corregir mis datos</button>
      </div>
      <form v-else id="vip-checkout" @submit.prevent="pay">
        <fieldset :disabled="sending">
          <div class="pair">
            <label>Nombre y apellido<input id="vip-name" v-model.trim="name" required minlength="2" maxlength="100" autocomplete="name" /></label>
            <label>Correo de tu cuenta<input id="vip-email" v-model.trim="email" required type="email" autocomplete="email" maxlength="150" aria-describedby="email-info" /></label>
          </div>
          <button v-if="correction" type="button" @click="email = correction">¿Usar {{ correction }}?</button>
          <p id="email-info"><strong>El correo con el que pagas será el de tu cuenta.</strong> Te enviaremos el acceso ahí. El cuestionario viene después del pago.</p>
          <div class="pair location">
            <label>País<input id="vip-country" v-model.trim="countryName" required list="countries" autocomplete="country-name" /></label>
            <datalist id="countries"><option v-for="c in COUNTRIES" :key="c.code" :value="c.name" /></datalist>
            <label>Ciudad<input id="vip-city" v-model.trim="city" required maxlength="80" autocomplete="address-level2" list="cities" /></label>
            <datalist id="cities"><option v-for="c in country?.cities" :key="c" :value="c" /></datalist>
          </div>
          <fieldset class="pair choices">
            <legend>Elige cómo empezar</legend>
            <label for="vip-now"><input id="vip-now" v-model="trial" type="radio" name="mode" :value="false" />Pagar {{ price }} hoy</label>
            <label for="vip-trial"><input id="vip-trial" v-model="trial" type="radio" name="mode" :value="true" />Probar 7 días</label>
          </fieldset>
          <p v-if="trial" class="info">Una prueba por persona. Se cobra $1 para verificar tu tarjeta y se solicita su anulación el mismo día. Si no cancelas antes del {{ trialDate }}, se cobra el año completo ese día.</p>
          <label class="check"><input id="vip-terms" v-model="terms" type="checkbox" required /><span>Acepto los <RouterLink to="/terminos" target="_blank">términos y condiciones</RouterLink>.</span></label>
          <label class="check"><input id="vip-renew" v-model="renew" type="checkbox" required /><span>Autorizo a PayPhone a guardar mi tarjeta y cobrar <strong>{{ price }} USD cada año</strong> desde {{ trial ? 'el ' + trialDate : 'hoy' }}. Puedo cancelar la renovación en Mi cuenta → Pagos.</span></label>
          <p v-if="error" role="alert">{{ error }} <RouterLink to="/login">Entrar a mi cuenta</RouterLink></p>
          <button class="submit" type="submit">{{ sending ? 'Preparando pago…' : trial ? 'Verificar tarjeta por $1' : 'Continuar al pago de ' + price }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
        </fieldset>
      </form>
      <p class="login">¿Ya pagaste? <RouterLink to="/app/cuestionario">Completa tu cuestionario</RouterLink></p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.checkout { min-height: 100svh; background: $lpb-crema; color: $lpb-cafe; padding: .5rem 18px 2rem; }
.framed { padding-top: var(--header-h); }
.inner { max-width: 610px; margin: auto; font-size: .9rem; overflow-wrap: anywhere; }
.back, .heading, .pair, .choices label, .check, .submit { display: flex; align-items: center; gap: .7rem; }
.back { min-height: 44px; font-weight: 650; width: fit-content; font-size: .82rem; }
.heading { justify-content: space-between; margin: .5rem 0 1.2rem; flex-wrap: wrap; }
h1 { font: 600 clamp(2rem, 7vw, 2.9rem)/1 $font-display; letter-spacing: -.05em; }
.heading strong { font-size: 1rem; }
fieldset { min-width: 0; border: 0; }
form > fieldset, .payment { display: flex; flex-direction: column; gap: .9rem; }
label:not(.check), legend { font-size: .84rem; font-weight: 700; }
.pair { align-items: stretch; }
.pair label { flex: 1; min-width: 0; }
.pair:first-child { flex-direction: column; }
input { font: inherit; accent-color: $lpb-cafe; }
input:not([type=radio],[type=checkbox]) { margin-top: .3rem; border: 1px solid $lpb-muted; border-radius: 12px; padding: .65rem .75rem; background: white; min-height: 46px; width: 100%; font-size: 1rem; font-weight: 450; color: $lpb-cafe; }
input:is([type=radio],[type=checkbox]) { flex: none; width: 19px; height: 19px; }
legend { margin-bottom: .5rem; }
.choices label { background: white; padding: .65rem; border: 2px solid transparent; border-radius: 12px; cursor: pointer; min-height: 50px; font-size: .8rem; }
.choices label:has(:checked) { border-color: $lpb-cafe; background: $lpb-aqua-soft; }
.check { font-size: .86rem; align-items: flex-start; padding: .3rem 0; cursor: pointer; }
.login { text-align: center; margin-top: 1rem; }
#email-info, .info { background: $lpb-aqua-soft; padding: .75rem; border-radius: 12px; font-size: .85rem; }
a:not(.back), button:not(.submit) { text-decoration: underline; text-underline-offset: .17em; font-weight: 700; }
.submit { justify-content: center; font-weight: 700; padding: 1rem; background: $lpb-cafe; color: white; border-radius: 99px; min-height: 54px; }
.submit:hover { background: $lpb-muted; }
[role=alert] { color: #8d2828; }
:focus-visible { outline: 3px solid $lpb-cafe; outline-offset: 3px; }
.placeholder { height: 240px; background: $lpb-aqua-soft; border-radius: 18px; }
@media(max-width: 589px) {
  .heading { margin-block: .25rem .75rem; }
  form > fieldset { gap: .55rem; }
  .pair:first-child { gap: .5rem; }
  .check { padding-block: .2rem; }
  #email-info { padding: .625rem; }
}
@media(min-width: 590px) {
  .checkout { padding-inline: 2rem; }
  .pair:first-child { flex-direction: row; }
  .inner { padding-top: 1rem; }
}
</style>
