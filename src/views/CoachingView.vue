<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCloudinary } from '@/composables/useCloudinary'
import { QUESTIONS, PLAN_COPY, COACHING_START, INJURY_IDS, STEP_INSIGHTS, type PlanId, type Question } from '@/config/coaching'
import { coachingService, type Coupon, type IntakeAnswers, type IntakeBasics } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'
import ExitIntent from '@/components/ui/ExitIntent.vue'
import { usePresale } from '@/composables/usePresale'
import { COUNTRIES, countryByCode, guessCountry, e164, nationalNumber, emailSuggestion } from '@/config/countries'

const { scarlett } = useCloudinary()

const DRAFT_KEY = 'coaching-intake-draft'
const TOTAL = QUESTIONS.length

// Precios compartidos con home y /preventa; el que se cobra lo decide el servidor.
const { prices, regular, presale, available, presaleOnly, saveVsAnnual } = usePresale()
const SAVED_KEY = 'coaching-intake-saved'
/** Modo enfocado: al empezar, el formulario ocupa la pantalla y se esconden hero y planes. */
const flowOpen = ref(false)
const MONTHS: Record<PlanId, number> = { monthly: 1, semester: 6, annual: 12 }
const acceptedTerms = ref(false)
/** Casilla aparte y sin marcar: Payphone exige consentimiento explícito para guardar la tarjeta y renovar. */
const acceptedRecurring = ref(false)
const EVERY: Record<PlanId, string> = { monthly: 'cada mes', semester: 'cada 6 meses', annual: 'cada año' }
const route = useRoute()
/** Llegó desde un correo de seguimiento: su formulario ya está guardado. */
const resumed = ref(false)
const coupon = ref<Coupon | null>(null)
const termsBox = ref<HTMLInputElement | null>(null)
const recurringBox = ref<HTMLInputElement | null>(null)

const basics = reactive<IntakeBasics>({ name: '', age: null, heightCm: null, weightKg: null, city: '', country: '', whatsapp: '', email: '' })
const answers = reactive<IntakeAnswers>({ goal: '', bodyResponse: '', experience: '', place: '', days: '', conditions: [], otherCondition: '', injuryDescription: '', hasMedicalAuthorization: false, food: '', blocker: '' })
const website = ref('') // honeypot

// País → código de WhatsApp y ciudades. El número se guarda siempre como +593995254965.
const countryCode = ref(guessCountry())
const country = computed(() => countryByCode(countryCode.value))
const QUICK_COUNTRIES = ['EC', 'CO', 'PE', 'MX', 'US', 'ES'].map(countryByCode)
const phoneRaw = ref('')
const phoneTouched = ref(false)
const phoneInput = ref<HTMLInputElement | null>(null)
const phoneE164 = computed(() => e164(phoneRaw.value, country.value))
const phonePreview = computed(() => {
  if (phoneE164.value) {
    const n = nationalNumber(phoneRaw.value, country.value)
    // Grupos naturales: 9 → 99 525 4965 · 10 → 300 123 4567 · 8 → 1234 5678
    const groups = n.length === 9 ? [2, 3, 4] : n.length === 10 ? [3, 3, 4] : n.length === 11 ? [1, 2, 4, 4] : [4, 4]
    let i = 0
    const pretty = groups.map((g) => n.slice(i, (i += g))).filter(Boolean).join(' ') + n.slice(i)
    return `Se guardará como +${country.value.dial} ${pretty}`
  }
  if (phoneTouched.value && phoneRaw.value) {
    return `Revisa tu número: en ${country.value.name} son ${country.value.min === country.value.max ? country.value.min : `${country.value.min} a ${country.value.max}`} dígitos sin el 0 inicial.`
  }
  return 'Con o sin el 0 inicial, o con el código del país: lo ordenamos por ti.'
})
watch(country, (c) => { basics.country = c.name }, { immediate: true })
/** El selector completo solo aparece con «Otro país» o si su país no está en las banderas. */
const otherCountry = ref(false)
const isQuickCountry = computed(() => QUICK_COUNTRIES.some((c) => c.code === countryCode.value))
const showCountrySelect = computed(() => otherCountry.value || !isQuickCountry.value)

/** Si pega un número con +código de otro país, se elige ese país solo. */
function onPhoneInput() {
  phoneInput.value?.setCustomValidity('')
  const raw = phoneRaw.value.trim()
  if (!raw.startsWith('+') && !raw.startsWith('00')) return
  const digits = raw.replace(/\D/g, '').replace(/^00/, '')
  if (digits.startsWith(country.value.dial)) return
  const match = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((c) => digits.startsWith(c.dial))
  if (match) countryCode.value = match.code
}

const emailHint = ref<string | null>(null)
function onEmailBlur() {
  basics.email = basics.email.trim().toLowerCase()
  emailHint.value = emailSuggestion(basics.email)
}
function useEmailHint() {
  if (emailHint.value) basics.email = emailHint.value
  emailHint.value = null
}

/** 0 = datos básicos, 1..7 = preguntas, 8 = plan y pago */
const step = ref(0)
const intakeId = ref<string | null>(null)
const suggestedPlan = ref<PlanId | null>(null)
const plan = ref<PlanId>('monthly')
const box = ref<PaymentBoxConfig | null>(null)
const sending = ref(false)
const error = ref('')
const stepHeading = ref<HTMLElement | null>(null)
const formSection = ref<HTMLElement | null>(null)

const questionGroup = computed<Question[]>(() => QUESTIONS[step.value - 1] ?? [])
const needsInjury = computed(() => answers.conditions.some((c) => INJURY_IDS.includes(c)))
const isPostpartum = computed(() => answers.conditions.includes('pregnancy_postpartum'))
const selectedPlanCopy = computed(() => PLAN_COPY.find((p) => p.id === plan.value)!)

async function resumeFromEmail() {
  const f = route.query.f, t = route.query.t
  if (typeof f !== 'string' || typeof t !== 'string') return
  try {
    const { data } = await coachingService.resume(f, t)
    intakeId.value = data.data.intakeId
    suggestedPlan.value = data.data.suggestedPlan
    plan.value = data.data.suggestedPlan
    basics.name = data.data.name
    coupon.value = data.data.coupon
    resumed.value = true
    goTo(TOTAL + 1)
  } catch (err: unknown) {
    const e = err as { status?: number }
    if (e.status === 409) error.value = 'Este formulario ya tiene un pago aprobado. Revisa tu correo para entrar a tu cuenta.'
  }
}

onMounted(async () => {
  resumeFromEmail()
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
    if (saved?.basics) Object.assign(basics, saved.basics)
    if (saved?.answers) Object.assign(answers, saved.answers)
    if (saved?.countryCode) countryCode.value = saved.countryCode
    if (saved?.phoneRaw) phoneRaw.value = saved.phoneRaw
  } catch { /* sin almacenamiento: se empieza en blanco */ }
  if (route.query.empezar) startWith()
  // Sesión guardada: si ya envió el formulario y se fue antes de pagar, vuelve a "Tu plan".
  if (!route.query.f) {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null')
      if (saved?.intakeId) {
        intakeId.value = saved.intakeId
        suggestedPlan.value = saved.suggestedPlan
        plan.value = bestPlan(saved.suggestedPlan)
        if (saved.name) basics.name = saved.name
        resumed.value = true
        flowOpen.value = true
        goTo(TOTAL + 1)
      }
    } catch { /* sin almacenamiento */ }
  }
})

/** Plan a preseleccionar: el sugerido si se puede comprar; si no, el de preventa. */
function bestPlan(id: PlanId): PlanId {
  return available.value[id] ? id : (PLAN_COPY.find((p) => available.value[p.id])?.id ?? id)
}

function exitFlow() {
  flowOpen.value = false
  step.value = 0
  nextTick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}

watch([basics, answers], () => {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ basics, answers, countryCode: countryCode.value, phoneRaw: phoneRaw.value })) } catch { /* ignorar */ }
}, { deep: true })
watch([countryCode, phoneRaw], () => {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ basics, answers, countryCode: countryCode.value, phoneRaw: phoneRaw.value })) } catch { /* ignorar */ }
})

// Con la transición el paso nuevo se monta después de que sale el anterior: ahí se enfoca.
function focusStep() { stepHeading.value?.focus({ preventScroll: true }) }

async function goTo(next: number) {
  error.value = ''
  step.value = next
  await nextTick()
  formSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  stepHeading.value?.focus({ preventScroll: true })
}

function startWith(id?: PlanId) {
  if (id && available.value[id]) plan.value = id
  flowOpen.value = true
  goTo(step.value)
}

function toggleCondition(id: string, checked: boolean) {
  if (id === 'none') answers.conditions = checked ? ['none'] : []
  else answers.conditions = checked
    ? [...answers.conditions.filter((c) => c !== 'none'), id]
    : answers.conditions.filter((c) => c !== id)
}

function onStepSubmit(event: Event) {
  const form = event.target as HTMLFormElement
  if (step.value === 0) {
    phoneTouched.value = true
    phoneInput.value?.setCustomValidity(phoneE164.value ? '' : phonePreview.value)
    if (phoneE164.value) basics.whatsapp = phoneE164.value
    basics.email = basics.email.trim().toLowerCase()
  }
  if (!form.reportValidity()) return
  if (step.value === 5 && answers.conditions.length === 0) {
    error.value = 'Marca al menos una opción (o «Ninguna»).'
    return
  }
  if (step.value < TOTAL) goTo(step.value + 1)
  else submitIntake()
}

async function submitIntake() {
  if (sending.value) return
  sending.value = true
  error.value = ''
  try {
    const { data } = await coachingService.submit({
      basics: { ...basics, weightKg: Number(String(basics.weightKg).replace(',', '.')) },
      answers: {
        ...answers,
        otherCondition: answers.conditions.includes('other') ? answers.otherCondition : undefined,
        injuryDescription: needsInjury.value ? answers.injuryDescription : undefined,
        hasMedicalAuthorization: isPostpartum.value ? answers.hasMedicalAuthorization : undefined,
      },
      website: website.value,
    })
    intakeId.value = data.data.intakeId
    suggestedPlan.value = data.data.suggestedPlan
    plan.value = bestPlan(data.data.suggestedPlan)
    box.value = null
    try { localStorage.setItem(SAVED_KEY, JSON.stringify({ intakeId: data.data.intakeId, suggestedPlan: data.data.suggestedPlan, name: basics.name })) } catch { /* ignorar */ }
    if (typeof fbq !== 'undefined') fbq('track', 'Lead', { content_name: 'Asesorías online — formulario' })
    goTo(TOTAL + 1)
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos guardar tus respuestas. Inténtalo otra vez.'
  } finally {
    sending.value = false
  }
}

async function preparePayment() {
  if (!intakeId.value || sending.value) return
  if (!acceptedTerms.value) {
    error.value = 'Acepta los términos y condiciones para continuar.'
    termsBox.value?.focus()
    return
  }
  if (!acceptedRecurring.value) {
    error.value = 'Autoriza la renovación automática para continuar.'
    recurringBox.value?.focus()
    return
  }
  sending.value = true
  error.value = ''
  box.value = null
  try {
    const { data } = await coachingService.checkout(intakeId.value, plan.value, acceptedTerms.value, acceptedRecurring.value, coupon.value?.code)
    box.value = data.data
    try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignorar */ }
    if (typeof fbq !== 'undefined') fbq('track', 'InitiateCheckout', { value: data.data.displayAmount, currency: 'USD', content_name: `Asesoría ${selectedPlanCopy.value.name}` })
  } catch (err: unknown) {
    const e = err as { message?: string; status?: number }
    if (e.status === 409) { try { localStorage.removeItem(SAVED_KEY) } catch { /* ignorar */ } }
    error.value = e.message || 'No pudimos abrir el pago. Inténtalo otra vez.'
  } finally {
    sending.value = false
  }
}

watch(plan, () => { box.value = null })

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`
const isPresale = (id: PlanId) => presale.value.active && prices.value[id] < regular.value[id]
/** El cupón no se suma a un plan que ya está en preventa (el servidor aplica la misma regla). */
const hasCoupon = (id: PlanId) => Boolean(coupon.value) && !isPresale(id)
const finalPrice = (id: PlanId) => hasCoupon(id) ? Math.round(prices.value[id] * (100 - coupon.value!.percent)) / 100 : prices.value[id]
const couponUntil = computed(() => coupon.value ? new Date(coupon.value.validUntil).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' }) : '')
const perMonth = (id: PlanId) => money(Math.round((prices.value[id] / MONTHS[id]) * 100) / 100)
const started = computed(() => flowOpen.value || step.value > 0)
const suggestedUnavailable = computed(() => Boolean(suggestedPlan.value && !available.value[suggestedPlan.value]))
const dateLabel = (d: Date) => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' })
const deadlineLabel = computed(() => dateLabel(new Date(presale.value.deadline)))
const afterLabel = computed(() => dateLabel(new Date(new Date(presale.value.deadline).getTime() + 60_000)))
const presalePlans = computed(() => PLAN_COPY.filter((p) => isPresale(p.id)))
</script>

<template>
  <div class="coaching">
    <section v-if="!started" class="hero" aria-labelledby="hero-title">
      <div class="hero__copy">
        <p class="kicker">Asesorías online con Scarlett Córdova</p>
        <h1 id="hero-title" class="display">Tu plan.<br /><span>Hecho para ti.</span></h1>
        <p class="hero__lead">Arrancamos el <strong>{{ COACHING_START }}</strong>. Respondes 7 preguntas y tu plan se arma según tus respuestas: nada es igual para todas.</p>
        <a href="#formulario" class="pill" @click.prevent="startWith()">Empezar ahora <span aria-hidden="true">↘</span></a>
        <p v-for="p in presalePlans" :key="p.id" class="hero__presale">
          <strong>Preventa hasta el {{ deadlineLabel }}</strong>
          {{ p.name }} a {{ money(prices[p.id]) }} en lugar de <s>{{ money(regular[p.id]) }}</s>. Desde el {{ afterLabel }} vuelve a su precio normal. Arrancamos el {{ COACHING_START }}.
        </p>
      </div>
      <figure class="hero__photo">
        <img :src="scarlett('heroine', { w: 900, h: 1125, crop: 'fill', gravity: 'face' })" alt="Scarlett Córdova" width="900" height="1125" fetchpriority="high" />
      </figure>
    </section>

    <section v-if="!started" class="plans section" aria-labelledby="plans-title">
      <h2 id="plans-title" class="display display--md">Elige<br /><span>tu plan.</span></h2>
      <p class="plans__lead">Mensual para probar, semestral para avanzar, anual para tener a Scarlett cerca.</p>
      <div class="plans__list">
        <article v-for="p in PLAN_COPY" :key="p.id" class="plan" :class="{ 'plan--vip': p.id === 'annual', 'plan--off': !available[p.id] }">
          <p class="plan__tag">{{ p.tagline }}</p>
          <h3>{{ p.name }}</h3>
          <p v-if="isPresale(p.id)" class="plan__badge">Precio de preventa · hasta el {{ deadlineLabel }}</p>
          <p class="plan__price"><s v-if="isPresale(p.id)">{{ money(regular[p.id]) }}</s> {{ money(prices[p.id]) }} <small>{{ p.period }}</small></p>
          <p class="plan__month">
            {{ p.id === 'monthly' ? 'Pagas mes a mes' : `Sale a ${perMonth(p.id)} al mes` }}<template v-if="isPresale(p.id)"> · ahorras {{ money(regular[p.id] - prices[p.id]) }}</template>
          </p>
          <p v-if="isPresale(p.id)" class="plan__after">Desde el {{ afterLabel }}: {{ money(regular[p.id]) }} {{ p.period }}</p>
          <p class="plan__for">{{ p.forWho }}</p>
          <ul><li v-for="item in p.includes" :key="item">{{ item }}</li></ul>
          <p v-if="!available[p.id]" class="plan__locked">Precio normal · se abre después de la preventa</p>
          <button v-if="available[p.id]" type="button" class="plan__cta" @click="startWith(p.id)">Quiero el {{ p.name }}</button>
          <button v-else type="button" class="plan__cta plan__cta--off" disabled>Disponible después del {{ afterLabel }}</button>
        </article>
      </div>
    </section>

    <section id="formulario" ref="formSection" class="intake section" :class="{ 'intake--focus': started }" aria-labelledby="intake-title">
      <button v-if="started && step === 0 && !resumed" type="button" class="intake__exit" @click="exitFlow">← Ver los planes</button>
      <div class="intake__card">
        <div v-if="step <= TOTAL" class="intake__progress">
          <label for="intake-progress">Paso {{ step + 1 }} de {{ TOTAL + 1 }}<span v-if="step === 0"> · menos de 2 minutos</span></label>
          <progress id="intake-progress" :max="TOTAL + 1" :value="step + 1" />
        </div>

        <Transition name="insight" mode="out-in">
          <aside :key="`insight-${step}`" class="insight" aria-label="Por qué te lo preguntamos">
            <span class="insight__icon" aria-hidden="true">✦</span>
            <p><strong>Por qué te lo preguntamos.</strong> {{ STEP_INSIGHTS[Math.min(step, STEP_INSIGHTS.length - 1)] }}</p>
          </aside>
        </Transition>

        <Transition name="step" mode="out-in" @after-enter="focusStep">
        <!-- Paso 0: datos básicos -->
        <form v-if="step === 0" key="datos" class="intake__form" novalidate @submit.prevent="onStepSubmit">
          <h2 id="intake-title" ref="stepHeading" tabindex="-1">Tus datos</h2>
          <div class="hp" aria-hidden="true">
            <label for="website">No llenar</label>
            <input id="website" v-model="website" name="website" tabindex="-1" autocomplete="off" />
          </div>
          <div class="grid">
          <div class="field">
            <label for="f-name">Nombre completo</label>
            <input id="f-name" v-model.trim="basics.name" name="name" autocomplete="name" required maxlength="120" enterkeyhint="next" />
          </div>
          <div class="field">
            <label for="f-email">Correo</label>
            <input id="f-email" v-model.trim="basics.email" name="email" type="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" required enterkeyhint="next" aria-describedby="f-email-hint" @blur="onEmailBlur" @input="emailHint = null" />
            <p v-if="emailHint" class="email-hint" role="status">¿Quisiste decir <strong>{{ emailHint }}</strong>? <button type="button" @click="useEmailHint">Usar este</button></p>
            <small id="f-email-hint">Aquí te llega tu acceso.</small>
          </div>
          <div class="field-row span-2">
            <div class="field">
              <label for="f-age">Edad</label>
              <input id="f-age" v-model.number="basics.age" name="age" type="text" inputmode="numeric" pattern="\d{2}" required enterkeyhint="next" />
            </div>
            <div class="field">
              <label for="f-height">Estatura (cm)</label>
              <input id="f-height" v-model.number="basics.heightCm" name="height" type="text" inputmode="numeric" pattern="\d{3}" required enterkeyhint="next" />
            </div>
            <div class="field">
              <label for="f-weight">Peso actual (kg)</label>
              <input id="f-weight" v-model.number="basics.weightKg" name="weight" type="text" inputmode="decimal" pattern="\d{2,3}([.,]\d)?" required enterkeyhint="next" />
            </div>
          </div>
          <div class="field span-2">
              <label for="f-country">País</label>
              <div class="flags" role="group" aria-label="Países más elegidos">
                <button v-for="c in QUICK_COUNTRIES" :key="c.code" type="button" class="flags__btn" :class="{ 'is-on': countryCode === c.code && !otherCountry }" :aria-pressed="countryCode === c.code && !otherCountry" @click="countryCode = c.code; otherCountry = false">
                  <span class="flags__flag" aria-hidden="true">{{ c.flag }}</span><span>{{ c.name }}</span>
                </button>
                <button type="button" class="flags__btn" :class="{ 'is-on': showCountrySelect }" :aria-pressed="showCountrySelect" @click="otherCountry = true">
                  <span class="flags__flag" aria-hidden="true">🌎</span><span>{{ showCountrySelect && !isQuickCountry ? country.name : 'Otro país' }}</span>
                </button>
              </div>
              <select v-show="showCountrySelect" id="f-country" v-model="countryCode" class="country" name="country" autocomplete="country" required>
                <button type="button" class="country__button"><selectedcontent></selectedcontent></button>
                <option v-for="c in COUNTRIES" :key="c.code" :value="c.code" class="country__option">
                  <span class="country__flag" aria-hidden="true">{{ c.flag }}</span>
                  <span class="country__name">{{ c.name }}<span class="visually-hidden">,</span></span>
                  <span class="country__dial">+{{ c.dial }}</span>
                </option>
              </select>
          </div>
          <div class="field">
              <label for="f-city">Ciudad</label>
              <input id="f-city" v-model.trim="basics.city" name="city" list="f-city-list" autocomplete="address-level2" placeholder="Escribe y elige" required enterkeyhint="next" aria-describedby="f-city-hint" />
              <datalist id="f-city-list"><option v-for="c in country.cities" :key="c" :value="c" /></datalist>
              <small id="f-city-hint">¿No está tu ciudad? Escríbela igual.</small>
          </div>
          <div class="field">
            <label for="f-whatsapp">WhatsApp <span class="field__note">· solo para avisos de tu plan</span></label>
            <div class="phone">
              <span class="phone__code" aria-hidden="true">{{ country.flag }} +{{ country.dial }}</span>
              <input id="f-whatsapp" ref="phoneInput" v-model="phoneRaw" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" required enterkeyhint="next" :aria-invalid="phoneTouched && !!phoneRaw && !phoneE164" aria-describedby="f-whatsapp-hint" @input="onPhoneInput" @blur="phoneTouched = true" />
            </div>
            <small id="f-whatsapp-hint" :class="{ 'is-ok': phoneE164, 'is-bad': phoneTouched && phoneRaw && !phoneE164 }" aria-live="polite">{{ phonePreview }}</small>
          </div>
          </div>
          <div class="intake__actions">
            <button type="submit" class="solid-link">Siguiente <span aria-hidden="true">→</span></button>
          </div>
        </form>

        <!-- Pasos 1..7: preguntas -->
        <form v-else-if="step <= TOTAL" :key="`pregunta-${step}`" class="intake__form" @submit.prevent="onStepSubmit">
          <fieldset v-for="(q, qi) in questionGroup" :key="q.key" class="question">
            <legend>
              <span :ref="qi === 0 ? (el) => (stepHeading = el as HTMLElement) : undefined" tabindex="-1" class="question__title">{{ q.title }}</span>
              <span class="question__hint">{{ q.hint }}</span>
            </legend>
            <div class="options">
              <template v-for="o in q.options" :key="o.id">
                <input
                  v-if="q.multiple"
                  :id="`${q.key}-${o.id}`" type="checkbox" class="visually-hidden" :name="q.key" :value="o.id"
                  :checked="answers.conditions.includes(o.id)"
                  @change="toggleCondition(o.id, ($event.target as HTMLInputElement).checked)"
                />
                <input
                  v-else
                  :id="`${q.key}-${o.id}`" v-model="(answers as Record<string, unknown>)[q.key]" type="radio" class="visually-hidden"
                  :name="q.key" :value="o.id" required
                />
                <label :for="`${q.key}-${o.id}`" class="option">{{ o.label }}</label>
              </template>
            </div>
          </fieldset>

          <template v-if="step === 5">
            <div v-if="answers.conditions.includes('other')" class="field">
              <label for="f-other">¿Cuál?</label>
              <input id="f-other" v-model.trim="answers.otherCondition" name="otherCondition" required maxlength="300" />
            </div>
            <div v-if="needsInjury" class="field">
              <label for="f-injury">Describe tu lesión en pocas palabras</label>
              <textarea id="f-injury" v-model.trim="answers.injuryDescription" name="injuryDescription" rows="3" required maxlength="500" aria-describedby="f-injury-hint" />
              <small id="f-injury-hint">Scarlett la revisa antes de enviarte tu plan.</small>
            </div>
            <div v-if="isPostpartum" class="notice" role="note">
              <p>Para embarazo o postparto necesitamos la autorización de tu médico. Scarlett te la pedirá antes de enviarte tu plan.</p>
              <input id="f-medical" v-model="answers.hasMedicalAuthorization" type="checkbox" name="hasMedicalAuthorization" />
              <label for="f-medical">Ya tengo la autorización médica</label>
            </div>
          </template>

          <p v-if="error" class="intake__error" role="alert">{{ error }}</p>
          <div class="intake__actions">
            <button type="button" class="ghost-link" @click="goTo(step - 1)">← Atrás</button>
            <button type="submit" class="solid-link" :disabled="sending">
              {{ step < TOTAL ? 'Siguiente' : sending ? 'Guardando…' : 'Ver mi plan' }} <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>

        <!-- Paso final: plan y pago -->
        <div v-else key="plan" class="intake__form">
          <h2 ref="stepHeading" tabindex="-1">Tu plan, {{ basics.name.split(' ')[0] }}.</h2>
          <p v-if="suggestedPlan" class="intake__lead">
            Según tus respuestas te recomendamos el plan <strong>{{ PLAN_COPY.find((p) => p.id === suggestedPlan)?.name }}</strong>. Puedes elegir otro.
          </p>
          <div v-if="presaleOnly" class="only" role="note">
            <p class="only__tag">Solo por preventa · hasta el {{ deadlineLabel }}</p>
            <p v-if="suggestedUnavailable">Te recomendamos el plan {{ PLAN_COPY.find((p) => p.id === suggestedPlan)?.name }}, pero por ahora solo está abierta la preventa del <strong>Anual VIP a {{ money(prices.annual) }}</strong>, que incluye todo eso y más.</p>
            <p v-else>Por ahora solo está abierta la preventa del <strong>Anual VIP a {{ money(prices.annual) }}</strong>.</p>
            <p>Después vuelve a {{ money(regular.annual) }}: si compras hoy, <strong>ahorras {{ money(saveVsAnnual) }}</strong>. Arrancamos el {{ COACHING_START }}.</p>
          </div>
          <div v-if="coupon" class="coupon" role="note">
            <p class="coupon__tag">Tu cupón · {{ coupon.percent }}% de descuento</p>
            <p class="coupon__code">{{ coupon.code }}</p>
            <p>Válido hasta el {{ couponUntil }}. Es único e intransferible: solo funciona con tu formulario.<template v-if="isPresale('annual')"> El Anual VIP ya está en preventa, así que el cupón aplica al Mensual y al Semestral.</template></p>
          </div>
          <fieldset class="question">
            <legend class="visually-hidden">Elige tu plan</legend>
            <div class="options">
              <template v-for="p in PLAN_COPY" :key="p.id">
                <input :id="`plan-${p.id}`" v-model="plan" type="radio" class="visually-hidden" name="plan" :value="p.id" :disabled="!available[p.id]" />
                <label :for="`plan-${p.id}`" class="option option--plan">
                  <span>{{ p.name }}<em v-if="p.id === suggestedPlan"> · recomendado</em><small v-if="isPresale(p.id)" class="option__presale">Preventa · ahorras {{ money(regular[p.id] - prices[p.id]) }}</small><small v-else-if="!available[p.id]" class="option__presale option__presale--off">Se abre después de la preventa</small></span>
                  <strong><s v-if="hasCoupon(p.id)" class="option__was">{{ money(prices[p.id]) }}</s> {{ money(finalPrice(p.id)) }} <small>{{ p.period }}</small></strong>
                </label>
              </template>
            </div>
          </fieldset>

          <div v-if="!box" class="terms">
            <input id="f-terms" ref="termsBox" v-model="acceptedTerms" type="checkbox" name="acceptedTerms" required />
            <label for="f-terms">Acepto los <RouterLink :to="{ name: 'terms' }" target="_blank">términos y condiciones</RouterLink></label>
          </div>
          <div v-if="!box" class="terms">
            <input id="f-recurring" ref="recurringBox" v-model="acceptedRecurring" type="checkbox" name="acceptedRecurring" required />
            <label for="f-recurring">
              Autorizo que mi tarjeta quede guardada de forma segura en PayPhone y que se cobren automáticamente
              <strong>{{ money(finalPrice(plan)) }} {{ EVERY[plan] }}</strong> para renovar mi asesoría hasta que la cancele.
              Te avisamos por correo antes de cada cobro y puedes cancelar cuando quieras desde tu cuenta (Pagos) o escribiendo a team@scarlettcordova.com.
            </label>
          </div>
          <p v-if="error" class="intake__error" role="alert">{{ error }}</p>
          <div v-if="!box" class="intake__actions">
            <button v-if="!resumed" type="button" class="ghost-link" @click="goTo(TOTAL)">← Atrás</button>
            <button type="button" class="solid-link" :disabled="sending" @click="preparePayment">
              {{ sending ? 'Abriendo pago…' : `Pagar ${money(finalPrice(plan))}` }} <span aria-hidden="true">→</span>
            </button>
          </div>
          <div v-else class="intake__pay" role="status">
            <p>Asesoría {{ selectedPlanCopy.name }} · <strong>{{ money(box.displayAmount) }} USD</strong> · {{ selectedPlanCopy.note }} · se renueva {{ EVERY[plan] }}</p>
            <PayphoneBox :key="box.clientTransactionId" :config="box" @error="error = $event" />
            <small>Pago seguro con PayPhone. Visa · Mastercard · Diners · Discover</small>
          </div>
        </div>
        </Transition>
      </div>
    </section>
    <ExitIntent :to="'/asesorias?empezar=1'" />
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino;
$orange: $lpb-green; // vino
$lime: $lpb-gold; // aqua
$paper: $lpb-paper;
$cream: $lpb-cream;
$display: 'Montserrat', $font-sans;

.coaching {
  background: $ink; color: $paper; font-family: $font-sans; padding-top: var(--header-h);
  p { line-height: 1.6; margin: 0; }
  h3 { margin: 0; }
}
.section { width: min(1200px, 100% - 32px); margin-inline: auto; padding-block: clamp(3.5rem, 9vw, 6.5rem); }

.kicker { font-family: $display; font-weight: 800; font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: $lime; }
.display {
  font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.045em; line-height: 1; margin: 0;
  font-size: clamp(2.9rem, 12vw, 5.6rem); text-wrap: balance;
  span { @include aurora-text; }
}
.display--md { font-size: clamp(2.3rem, 9vw, 4.2rem); }

/* Botones */
.pill, .solid-link {
  display: inline-flex; align-items: center; justify-content: center; gap: .75rem;
  min-height: 56px; padding: 1rem 1.75rem; border: 0; border-radius: 999px; cursor: pointer;
  background: $orange; color: $lpb-white; font-family: $display; font-weight: 800; font-size: .88rem; letter-spacing: .04em; text-transform: uppercase; text-decoration: none;
  box-shadow: 0 14px 34px -14px rgba($orange, .7); transition: background .2s ease, transform .2s ease;
  &:hover:not(:disabled) { background: $lpb-vino-light; transform: translateY(-2px); }
  &:disabled { opacity: .6; cursor: progress; }
}
.pill { background: $lpb-aqua; color: $ink; box-shadow: 0 14px 34px -14px rgba($lpb-aqua, .55); &:hover:not(:disabled) { background: $lpb-white; } }
.ghost-link { background: none; border: 0; font: inherit; font-weight: 600; font-size: .95rem; color: rgba($ink, .7); min-height: 48px; padding-inline: .25rem; cursor: pointer; &:hover { color: $ink; } }
:is(.pill, .solid-link, .ghost-link, .plan__cta):focus-visible, input:focus-visible + .option { outline: 3px solid $ink; outline-offset: 3px; }
:is(.hero .pill, .plan--vip .plan__cta):focus-visible { outline-color: $lime; }

/* Hero */
.hero {
  display: flex; flex-direction: column; gap: 2rem; padding: 2.5rem 16px 3.5rem;
  @include hero-crema;
  &__copy { display: flex; flex-direction: column; gap: 1.1rem; align-items: flex-start; }
  &__lead { font-size: clamp(1.05rem, 3.8vw, 1.3rem); font-weight: 600; max-width: 34ch; }
  .pill { align-self: stretch; }
  &__presale { background: rgba($lpb-aqua, .22); border-radius: 20px; padding: 1rem 1.15rem; font-size: .92rem; color: rgba($ink, .85); max-width: 44ch;
    strong { display: block; color: $lpb-cafe-medio; font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; margin-bottom: .25rem; } s { opacity: .6; } }
  &__photo { margin: 0; align-self: center; width: min(100%, 440px);
    img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 999px 999px 28px 28px; } }
}

/* Planes */
.plans .display span { background: none; -webkit-text-fill-color: currentColor; color: $lpb-amber; }
.plans {
  width: 100%; max-width: none; padding-inline: max(16px, calc((100% - 1200px) / 2)); background: $lpb-aqua; color: $ink;
  &__lead { color: rgba($ink, .7); margin: 1rem 0 2rem; max-width: 50ch; }
  &__list { display: flex; flex-direction: column; gap: 1rem; }
}
.plan {
  display: flex; flex-direction: column; gap: .5rem; background: $lpb-crema; border-radius: 28px; padding: 1.75rem 1.5rem;
  &:nth-child(2) { background: $lpb-celeste; }
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .12em; color: $orange; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.6rem; letter-spacing: -.02em; }
  &__badge { align-self: flex-start; background: $lpb-celeste; color: $lpb-ink; font-family: $display; font-weight: 800; font-size: .68rem; text-transform: uppercase; letter-spacing: .08em; padding: .35rem .75rem; border-radius: 999px; margin-top: .25rem; }
  &__price { font-family: $display; font-weight: 900; font-size: 2.8rem; letter-spacing: -.03em; line-height: 1.1; margin-top: .25rem !important;
    small { font-family: $font-sans; font-weight: 500; font-size: .9rem; } s { font-size: .45em; opacity: .5; margin-right: .2em; } }
  &__month { font-weight: 700; font-size: .92rem; }
  &__after { font-size: .82rem; color: rgba($ink, .6); }
  &__for { color: rgba($ink, .75); }
  ul { list-style: none; padding: 0; margin: .75rem 0 1.5rem; display: flex; flex-direction: column; gap: .55rem; font-size: .92rem; color: rgba($ink, .8);
    li { position: relative; padding-left: 1.5rem; &::before { content: '✓'; position: absolute; left: 0; color: $orange; font-weight: 800; } } }
  &__cta { margin-top: auto; min-height: 54px; border: 0; border-radius: 999px; background: $ink; color: $paper; cursor: pointer;
    font-family: $display; font-weight: 800; font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; &:hover { background: $lpb-green-dark; } }
  &--vip { @include aurora; color: $paper;
    .plan__tag { color: $lime; } .plan__after, .plan__for, ul { color: rgba($paper, .78); } ul li::before { color: $lime; }
    .plan__cta { background: $lpb-aqua; color: $ink; &:hover { background: $lpb-white; } } }
}

/* Formulario */
.intake {
  scroll-margin-top: var(--header-h);
  &__card { max-width: 680px; margin-inline: auto; background: $paper; color: $ink; border-radius: 28px; padding: 1.75rem 1.25rem 2rem; }
  &__form { display: flex; flex-direction: column; gap: 1.15rem;
    h2 { font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; font-size: clamp(1.7rem, 5vw, 2.2rem); line-height: 1; outline: none; } }
  &__progress { display: flex; flex-direction: column; gap: .5rem; margin-bottom: 1.25rem; font-family: $display; font-weight: 800; font-size: .72rem; text-transform: uppercase; letter-spacing: .1em; color: $orange;
    progress { width: 100%; height: 8px; appearance: none; border: 0; border-radius: 999px; overflow: hidden; background: $cream; accent-color: $orange;
      &::-webkit-progress-bar { background: $cream; } &::-webkit-progress-value { background: $orange; border-radius: 999px; transition: width .3s; } &::-moz-progress-bar { background: $orange; } } }
  &__actions { display: flex; justify-content: space-between; align-items: center; gap: .75rem; margin-top: .5rem;
    > .solid-link { flex: 1 1 auto; } > .solid-link:only-child { width: 100%; } }
  &__lead { color: rgba($ink, .75); }
  &__error { color: $alert-error; background: $alert-error-bg; padding: .8rem 1rem; border-radius: 14px; font-size: .92rem; }
  &__pay { display: flex; flex-direction: column; gap: 1rem; small { color: rgba($ink, .6); font-size: .8rem; } }
}

.field { display: flex; flex-direction: column; gap: .35rem; flex: 1 1 90px; min-width: 0;
  label { font-size: .88rem; font-weight: 700; }
  small { color: rgba($ink, .6); font-size: .8rem; }
  input, textarea { font: inherit; font-size: max(1rem, 1em); padding: .7rem 1rem; min-height: 50px; width: 100%; box-sizing: border-box;
    border: 1.5px solid $lpb-taupe; border-radius: 16px; background: $lpb-white; color: $ink;
    &:focus-visible { outline: 3px solid rgba($orange, .35); outline-offset: 0; border-color: $orange; }
    &:user-invalid { border-color: $alert-error; } }
  textarea { resize: vertical; }
}
.field-row { display: flex; flex-wrap: wrap; gap: .75rem; }
.field--wide { flex-basis: 220px; }
.field__note { font-weight: 500; color: rgba($ink, .55); }
.field small.is-ok { color: #2f7a3a; font-weight: 600; }
.field small.is-bad { color: $alert-error; font-weight: 600; }
.flags { display: flex; gap: .5rem; overflow-x: auto; padding: .15rem .1rem .5rem; scrollbar-width: none; &::-webkit-scrollbar { display: none; }
  &__btn { flex: 0 0 auto; display: flex; align-items: center; gap: .45rem; min-height: 44px; padding: .4rem .85rem .4rem .6rem; border-radius: 999px;
    background: $cream; border: 2px solid transparent; cursor: pointer; font: inherit; font-size: .85rem; font-weight: 700; color: $ink; white-space: nowrap; transition: transform .15s, border-color .15s, background .15s;
    &:hover { transform: translateY(-2px); border-color: rgba($orange, .4); }
    &.is-on { background: $ink; color: $paper; border-color: $ink; box-shadow: 0 10px 22px -12px rgba($ink, .8); }
    &:focus-visible { outline: 3px solid rgba($orange, .5); outline-offset: 2px; } }
  &__flag { font-size: 1.3rem; line-height: 1; } }
.grid { display: grid; grid-template-columns: 1fr; gap: 1rem; }
.flags + .country { margin-top: .25rem; }
@media (prefers-reduced-motion: reduce) { .flags__btn { transition: none; } }
/* Selector de país: <select> personalizable nativo; en Firefox queda el selector del sistema. */
.country { width: 100%; min-height: 58px; border: 1.5px solid $lpb-taupe; border-radius: 16px; background: $lpb-white; color: $ink;
  font: inherit; font-size: max(1rem, 1em); padding: .6rem 1rem; cursor: pointer;
  &:focus-visible { outline: 3px solid rgba($orange, .35); outline-offset: 0; border-color: $orange; } }
@supports (appearance: base-select) {
  .country, .country::picker(select) { appearance: base-select; }
  .country { display: flex; align-items: center; justify-content: space-between; padding: .5rem 1rem; transition: border-color .2s ease, box-shadow .2s ease; }
  .country:open { border-color: $orange; box-shadow: 0 0 0 4px rgba($orange, .15); }
  .country::picker-icon { color: $ink; transition: rotate .32s cubic-bezier(.16, 1, .3, 1); }
  .country:open::picker-icon { rotate: 180deg; }
  .country__button { display: contents; }
  .country selectedcontent { display: flex; align-items: center; gap: .75rem; font-weight: 700; }
  .country selectedcontent .country__dial { margin-left: auto; }
  .country::picker(select) { border: 0; border-radius: 22px; padding: .5rem; margin-top: .4rem; background: $lpb-white; color: $ink;
    box-shadow: 0 24px 60px -18px rgba($ink, .45); max-height: min(60vh, 440px); width: anchor-size(width);
    overscroll-behavior: contain; scroll-padding-block: .5rem;
    /* Entrada y salida suaves: solo opacidad y transform (compositor), sin animar alturas. */
    opacity: 0; transform: translateY(-8px) scale(.98); transform-origin: top center;
    transition: opacity .22s ease, transform .32s cubic-bezier(.16, 1, .3, 1), display .32s, overlay .32s;
    transition-behavior: allow-discrete; }
  .country:open::picker(select) { opacity: 1; transform: none; }
  @starting-style { .country:open::picker(select) { opacity: 0; transform: translateY(-8px) scale(.98); } }

  /* Celular: hoja que sube desde abajo, a todo el ancho y al alcance del pulgar. */
  @media (max-width: 600px) {
    .country::picker(select) {
      position-area: none; inset: auto 0 0 0; margin: 0; width: 100%; max-height: 72svh;
      border-radius: 26px 26px 0 0; padding: .75rem .75rem calc(.75rem + env(safe-area-inset-bottom));
      box-shadow: 0 -20px 60px -10px rgba($ink, .55);
      transform: translateY(100%); transform-origin: bottom center;
      transition: opacity .2s ease, transform .42s cubic-bezier(.16, 1, .3, 1), display .42s, overlay .42s;
      transition-behavior: allow-discrete; }
    .country:open::picker(select) { transform: none; }
    @starting-style { .country:open::picker(select) { opacity: 0; transform: translateY(100%); } }
    .country__option { min-height: 56px; padding: .8rem 1rem; font-size: 1.02rem; }
    .country__flag { font-size: 1.8rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .country::picker(select), .country::picker-icon { transition: none !important; }
  }
  .country__option { display: flex; align-items: center; gap: .85rem; padding: .7rem .85rem; border-radius: 14px; font-weight: 600; cursor: pointer; transition: background .15s ease, color .15s ease;
    &:hover, &:focus-visible { background: $cream; outline: none; }
    &:checked { background: $ink; color: $paper; .country__dial { color: $lime; } }
    &::checkmark { display: none; } }
  .country__flag { font-size: 1.6rem; line-height: 1; }
  .country__dial { margin-left: auto; font-size: .85rem; font-weight: 700; color: rgba($ink, .55); }
}
.phone { display: flex; align-items: stretch; border: 1.5px solid $lpb-taupe; border-radius: 16px; background: $lpb-white; overflow: hidden;
  &:focus-within { outline: 3px solid rgba($orange, .35); border-color: $orange; }
  &__code { display: flex; align-items: center; padding: 0 .9rem; background: $cream; font-weight: 700; white-space: nowrap; font-size: .98rem; }
  input { border: 0 !important; border-radius: 0 !important; outline: none !important; min-width: 0; flex: 1; } }
.email-hint { margin: .15rem 0 0 !important; font-size: .88rem; background: rgba($orange, .1); border-radius: 12px; padding: .55rem .75rem;
  button { background: none; border: 0; padding: .25rem; min-height: 32px; font: inherit; font-weight: 700; color: $orange; text-decoration: underline; cursor: pointer; } }

.question { border: 0; padding: 0; margin: 0; min-width: 0;
  legend { display: flex; flex-direction: column; gap: .35rem; margin-bottom: 1rem; padding: 0; }
  &__title { font-family: $display; font-weight: 900; font-size: clamp(1.45rem, 6vw, 2rem); letter-spacing: -.02em; line-height: 1.12; outline: none; }
  &__hint { font-size: .85rem; color: rgba($ink, .6); }
  & + & { margin-top: 1.25rem; }
}
.options { display: flex; flex-direction: column; gap: .6rem; }
.option {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  min-height: 58px; padding: .95rem 1.15rem; border-radius: 18px; background: $cream; border: 2px solid transparent;
  cursor: pointer; font-size: 1rem; font-weight: 600; line-height: 1.35; -webkit-tap-highlight-color: transparent;
  transition: background .15s, color .15s, border-color .15s;
  &:hover { border-color: rgba($orange, .45); }
  &--plan { strong { font-family: $display; font-weight: 900; font-size: 1.45rem; text-align: right; flex-shrink: 0; max-width: 60%; small { font-family: $font-sans; font-weight: 500; font-size: .75rem; } } em { font-style: normal; color: $orange; } }
}
input:checked + .option { background: $ink; border-color: $ink; color: $paper; em { color: $lime; } }
.option__presale { display: block; font-size: .75rem; font-weight: 600; color: $orange; margin-top: .15rem; }
input:checked + .option .option__presale { color: $lime; }

.insight { display: flex; gap: .7rem; align-items: flex-start; background: rgba($lime, .16); color: $ink; border-radius: 16px; padding: .7rem .9rem; margin-bottom: 1rem;
  p { margin: 0; font-size: .85rem; line-height: 1.5; color: rgba($ink, .78); } strong { color: $ink; font-weight: 700; }
  &__icon { flex-shrink: 0; width: 1.6rem; height: 1.6rem; border-radius: 50%; display: grid; place-items: center; background: $ink; color: $lime; font-size: .8rem; } }
.step-enter-active { transition: opacity .35s ease, transform .45s $ease-soft; }
.step-leave-active { transition: opacity .16s ease, transform .16s $ease-exit; }
.step-enter-from { opacity: 0; transform: translateY(12px); }
.step-leave-to { opacity: 0; transform: translateY(-6px); }
@media (prefers-reduced-motion: reduce) { .step-enter-from, .step-leave-to { transform: none; } }
.insight-enter-active, .insight-leave-active { transition: opacity .25s ease, transform .3s cubic-bezier(.16, 1, .3, 1); }
.insight-enter-from { opacity: 0; transform: translateY(6px); }
.insight-leave-to { opacity: 0; transform: translateY(-4px); }
@media (prefers-reduced-motion: reduce) { .insight-enter-active, .insight-leave-active { transition: none; } }
.intake--focus { padding-top: 1.25rem; min-height: calc(100svh - var(--header-h)); }
.intake__exit { display: inline-flex; align-items: center; min-height: 44px; margin: 0 auto 1rem; max-width: 680px; width: 100%; background: none; border: 0; padding: 0;
  color: rgba($paper, .75); font-family: $display; font-weight: 800; font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; &:hover { color: $lime; } }
.only { background: rgba($orange, .1); border-radius: 20px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .4rem; font-size: .95rem;
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; color: $orange; } strong { color: $ink; } }
.plan--off { opacity: .72; }
.plan__locked { font-size: .82rem; font-weight: 700; color: rgba($ink, .6); }
.plan__cta--off { background: rgba($ink, .12) !important; color: rgba($ink, .55) !important; cursor: not-allowed; }
.option__presale--off { color: rgba($ink, .5) !important; }
input:disabled + .option { opacity: .55; cursor: not-allowed; &:hover { border-color: transparent; } }
.coupon { background: $ink; color: $paper; border-radius: 20px; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: .35rem;
  &__tag { font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; color: $lime; }
  &__code { font-family: $display; font-weight: 900; font-size: 1.6rem; letter-spacing: .02em; }
  p:last-child { font-size: .88rem; color: rgba($paper, .8); } }
.option__was { font-size: .6em; opacity: .5; margin-right: .2em; }
.option--plan strong small { display: block; }
.notice { background: rgba($orange, .1); border-radius: 18px; padding: 1rem 1.1rem; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem;
  p { flex-basis: 100%; font-size: .92rem; margin: 0 0 .25rem; }
  input { width: 24px; height: 24px; accent-color: $ink; }
  label { font-size: .95rem; padding-block: .5rem; } }
.terms { display: flex; align-items: flex-start; gap: .65rem; font-size: .95rem;
  // Arriba y no centrada: la casilla de renovación tiene un texto de varias líneas.
  input { width: 24px; height: 24px; flex-shrink: 0; margin-top: .6rem; accent-color: $orange; }
  label { padding-block: .6rem; } a { text-decoration: underline; text-underline-offset: 3px; font-weight: 600; } }

.visually-hidden { position: absolute; clip-path: inset(50%); overflow: hidden; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; white-space: nowrap; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }

@media (min-width: 760px) {
  .plans__list { flex-direction: row; align-items: stretch; > * { flex: 1 1 0; } }
  .intake__card { padding: 2.25rem 2.5rem; max-width: 780px; }
  .grid { grid-template-columns: 1fr 1fr; gap: 1.1rem 1.25rem; }
  .span-2 { grid-column: 1 / -1; }
  .flags { flex-wrap: wrap; overflow: visible; }
  .intake__exit { max-width: 780px; }
  .intake__actions > .solid-link { flex: 0 0 auto; }
}
@media (min-width: 1000px) {
  .hero { flex-direction: row; align-items: center; justify-content: space-between; min-height: calc(100svh - var(--header-h)); gap: 3rem; padding: 3rem max(16px, calc((100% - 1200px) / 2));
    &__copy { flex: 1 1 55%; } &__photo { flex: 0 1 420px; } .pill { align-self: flex-start; } }
}
@media (prefers-reduced-motion: reduce) { .option, .pill, .solid-link, progress::-webkit-progress-value { transition: none; } }
</style>
