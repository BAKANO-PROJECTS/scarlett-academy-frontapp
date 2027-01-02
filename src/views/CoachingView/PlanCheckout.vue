<script setup lang="ts">
import { openCheckout } from '@/services/academyMeta'
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { EVERY, MONTHS, PLAN_COPY, trainingFormat, type PlanId } from '@/config/coaching'
import { campaignOrigin, registeredVisit } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'
import AppSelect from '@/components/ui/AppSelect.vue'
import { countryOptions, cityOptions, countryByCode, emailSuggestion, guessCountry } from '@/config/countries'
import { coachingService, type RoutineCheckout } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'
import PaymentTrust from '@/components/presale/PaymentTrust.vue'

const { prices, regular, status, reload, available, bonusDays, money, isPresale, deadlineLabel, afterLabel, launched, startLabel } = usePresale()
const route = useRoute()
const selection = computed(() => ({
  name: 'coaching',
  query: { planes: '1', ...Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
    /^(utm_(source|medium|campaign|term|content|id)|fbclid|enfoque)$/.test(k) && typeof v === 'string')) },
}))
const { plan, routine } = defineProps<{ plan: PlanId; routine?: RoutineCheckout }>()
const emit = defineEmits<{ back: []; changeEmail: [] }>()
const choice = computed(() => PLAN_COPY.find(p => p.id === plan)!)
const user = useUserStore()
const fromAccount = route.query.desde === 'cuenta' && user.isAuthenticated && user.role === 'user'
const name = ref(routine?.name ?? (fromAccount ? user.fullName : ''))
const email = ref(routine?.email ?? (fromAccount ? user.email || '' : ''))
const city = ref('')
const countryCode = ref(guessCountry())
const country = computed(() => countryByCode(countryCode.value))
const cities = computed(() => cityOptions(country.value))
watch(countryCode, () => { city.value = '' })
const correction = computed(() => routine?.email || fromAccount ? undefined : emailSuggestion(email.value))
const terms = ref(false)
const authorized = ref(false)
const sending = ref(false)
const error = ref('')
const box = ref<PaymentBoxConfig>()
const paymentTitle = ref<HTMLElement>()
const price = computed(() => money(prices.value[plan]))

watch([price, () => bonusDays.value[plan], () => available.value[plan], () => isPresale(plan)], () => {
  if (authorized.value || box.value) error.value = 'La oferta cambió. Revisa el nuevo importe y vuelve a autorizar el pago.'
  box.value = undefined
  authorized.value = false
})
async function pay() {
  if (sending.value || box.value || status.value !== 'ready' || !available.value[plan]) return
  if (!terms.value) return
  if (!city.value.trim()) {
    error.value = 'Escribe tu ciudad.'
    document.getElementById('vip-city')?.focus()
    return
  }
  // Solo el envío del formulario autoriza el importe y la frecuencia visibles.
  authorized.value = true
  sending.value = true
  error.value = ''
  const expectedPrice = prices.value[plan]
  const expectedBonusDays = bonusDays.value[plan]
  try {
    const { data } = await coachingService.buyPlan({
      ...(routine ? { routineReference: routine.reference, completedFirst: routine.completedFirst } : {}),
      name: name.value, email: email.value.toLowerCase(), country: country.value.name, city: city.value.trim(),
      origin: campaignOrigin(route.query),
      plan, expectedPrice, expectedBonusDays, visitId: registeredVisit(), acceptedTerms: terms.value, checkoutFollowUp: terms.value, acceptedRecurring: authorized.value, trial: false,
    })
    if (data.data.amount !== Math.round(expectedPrice * 100) || data.data.accessMonths !== MONTHS[plan] ||
        (data.data.bonusDays ?? 0) !== expectedBonusDays || expectedBonusDays !== bonusDays.value[plan] ||
        expectedPrice !== prices.value[plan] || !authorized.value || !available.value[plan]) {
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
    authorized.value = false
    if (e.status === 409) await reload()
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="checkout">
    <div class="inner">
      <div class="checkout-nav">
        <button v-if="routine" type="button" class="back" :disabled="sending" @click="emit('back')"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver a los planes</button>
        <RouterLink v-else-if="fromAccount" class="back" to="/app"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver a Mi asesoría</RouterLink>
        <RouterLink v-else class="back" :to="selection"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver a los planes</RouterLink>
        <BrandWordmark dark size="sm" />
      </div>
      <div class="heading">
        <h1>{{ choice.brand }}</h1>
        <strong v-if="status === 'ready' && available[plan]" id="subscription-price"><small v-if="isPresale(plan)">Preventa</small>{{ price }} USD {{ EVERY[plan] }}</strong>
      </div>
      <p v-if="status === 'ready' && available[plan] && isPresale(plan) && !box" class="deadline">
        <strong>Preventa hasta el {{ deadlineLabel }} · 23:59 en Ecuador</strong>
        <span v-if="bonusDays[plan]">7 días extra de regalo · Empezamos {{ startLabel }}.</span>
        <span v-else>Empezamos {{ startLabel }} · Precio normal desde el {{ afterLabel }} · {{ money(regular[plan]) }}</span>
      </p>
      <div v-if="status === 'loading'" role="status" aria-label="Verificando precio" class="placeholder"></div>
      <p v-else-if="status === 'error'" role="alert">No se pudo verificar el precio. <button @click="reload">Volver a intentar</button></p>
      <p v-else-if="!available[plan]">Este plan no está disponible. <RouterLink to="/asesorias">Ver otros planes</RouterLink></p>
      <div v-else-if="box" class="payment">
        <h2 ref="paymentTitle" tabindex="-1">Completa tu pago de {{ price }}</h2>
        <p>Elige tarjeta o saldo PayPhone. Recibirás el acceso en <strong>{{ email }}</strong> al confirmar el pago.</p>
        <PayphoneBox :config="box" />
        <div class="payment-help">
          <button type="button" @click="box = undefined; authorized = false">Corregir mis datos</button>
          <a href="mailto:team@scarlettcordova.com?subject=Ayuda%20con%20mi%20pago%20en%20Lett%E2%80%99S">Necesito ayuda para pagar</a>
        </div>
        <p class="payment-terms">
          <template v-if="box.bonusDays && !launched">Primera renovación el 18 de febrero. </template>
          Renovación automática de {{ price }} {{ EVERY[plan] }}. Cancela cuando quieras en Mi cuenta → Pagos.
        </p>
      </div>
      <form v-else id="vip-checkout" @submit.prevent="pay">
        <fieldset :disabled="sending">
          <div v-if="fromAccount && email" class="contact-summary">
            <div><strong>{{ name }}</strong><span>{{ email }}</span></div>
          </div>
          <div v-else-if="routine?.email && routine.name" class="contact-summary">
            <div><strong>{{ name }}</strong><span>{{ email }}</span></div>
            <button type="button" class="change-email" @click="emit('changeEmail')">Editar</button>
          </div>
          <div v-else class="pair">
            <label>Nombre y apellido<input id="vip-name" v-model.trim="name" required minlength="2" maxlength="100" autocomplete="name" /></label>
            <label>Correo para recibir tu acceso<input id="vip-email" v-model.trim="email" :readonly="Boolean(routine?.email)" required type="email" autocomplete="email" maxlength="150" aria-describedby="email-info" /></label>
          </div>
          <button v-if="correction" class="letts-change" type="button" @click="email = correction">¿Usar {{ correction }}?</button>
          <p id="email-info">
            <strong>{{ choice.includes.join(' · ') }}</strong>
            {{ trainingFormat }}
          </p>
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
          <p id="charge-info">
            <strong>Pagas {{ price }} hoy.</strong> Al continuar, autorizas la renovación automática de {{ price }} {{ EVERY[plan] }}.
            <template v-if="bonusDays[plan] && !launched"> Primera renovación el 18 de febrero.</template>
          </p>
          <p v-if="error" role="alert" class="letts-change">{{ error }} <RouterLink to="/login">Entrar a mi cuenta</RouterLink></p>
          <button class="submit" type="submit" aria-describedby="charge-info cancel-info followup-info">
            {{ sending ? 'Preparando pago…' : 'Continuar a PayPhone · ' + price }}
            <i v-if="!sending" class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
          <div class="assurance">
            <PaymentTrust />
            <p id="cancel-info">Cancela cuando quieras.</p>
          </div>
          <p id="followup-info" class="followup-note">Si el pago queda pendiente, recibirás hasta 3 recordatorios diarios por correo durante 72 horas. Puedes darte de baja en cada mensaje. <RouterLink to="/politicas-privacidad" target="_blank">Privacidad</RouterLink></p>
        </fieldset>
      </form>
      <p v-if="routine" class="login">¿Ya eres alumna? <RouterLink to="/login">Entrar a Lett’s</RouterLink></p>
      <p v-else-if="!fromAccount" class="login">¿Ya pagaste? <RouterLink to="/app/cuestionario">Completa tu cuestionario</RouterLink></p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.checkout { min-height: 100svh; background: $letts-piel; color: $lpb-cafe; padding: .5rem 18px 2rem; }
.contact-summary {
  display: flex;
  gap: .8rem;
  align-items: center;
  justify-content: space-between;
  padding: .8rem 1rem;
  border-radius: 1rem;
  background: #fff9f6;
  span { display: block; }
}
.followup-note { font-size: .82rem; line-height: 1.4; color: $letts-canela; }
.change-email { min-height: 44px; text-decoration: underline; font-weight: 700; }
.checkout-nav { display: flex; align-items: center; justify-content: space-between; gap: .6rem; padding-block: .25rem; }
.deadline { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem 1rem; font-size: .81rem; margin-bottom: 1rem; line-height: 1.45; }
.inner { max-width: 610px; margin: auto; font-size: .9rem; overflow-wrap: anywhere; }
.back, .heading, .pair, .check, .submit { display: flex; align-items: center; gap: .7rem; }
.back { min-height: 44px; font-weight: 700; width: fit-content; font-size: .92rem; }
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
.check { min-height: 44px; font-size: .86rem; align-items: center; cursor: pointer; }
#charge-info { margin-top: -.55rem; font-size: .83rem; line-height: 1.45; }
.login { text-align: center; margin-top: 1rem; }
#email-info { font-size: .82rem; line-height: 1.45; }
#email-info strong { display: block; }
#cancel-info, .followup-note, .payment-terms { text-align: center; line-height: 1.45; }
.payment-help { display: flex; flex-wrap: wrap; justify-content: center; column-gap: 1.25rem; }
.payment-help > * { display: inline-flex; align-items: center; min-height: 44px; font-size: .87rem; }
.payment-terms { font-size: .84rem; color: $letts-canela; }
.payment h2 { font-size: 1.25rem; font-weight: 800; letter-spacing: -.035em; }
.payment > p { overflow-wrap: anywhere; }
.assurance { display: flex; flex-direction: column; gap: .45rem; }
#cancel-info { font-size: .86rem; font-weight: 600; }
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
  .heading { gap: .35rem; align-items: center; }
  .heading strong { font-size: .92rem; text-align: right; }
  .heading small { display: block; }
  .back { min-height: 44px; }
  .location { gap: .55rem; }
  .location > div:first-child { flex: 1.08; }
  .location :deep(.app-select__trigger) { padding-inline: .55rem; gap: .3rem; }
  .location :deep(.app-select__label) { font-size: .9rem; gap: .35rem; }
  .location :deep(.app-select__label small) { display: none; }
  .location :deep(.app-select__input) { font-size: 1rem; }
  .check { line-height: 1.4; }
  .heading { margin-block: .25rem .75rem; }
  form > fieldset { gap: .55rem; }
  .pair:first-child { gap: .5rem; }
  #charge-info { margin-top: -.25rem; }
}
@media(min-width: 590px) {
  .checkout { padding-inline: 2rem; }
  .pair:first-child { flex-direction: row; }
  .location > div:first-child { flex: 1.18; }
  .inner { padding-top: 1rem; }
}
</style>
