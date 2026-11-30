<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useCloudinary } from '@/composables/useCloudinary'
import { QUESTIONS, PLAN_COPY, INJURY_IDS, type PlanId, type Question } from '@/config/coaching'
import { coachingService, type IntakeAnswers, type IntakeBasics } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import PayphoneBox from '@/components/presale/PayphoneBox.vue'

const { scarlett } = useCloudinary()

const DRAFT_KEY = 'coaching-intake-draft'
const TOTAL = QUESTIONS.length

// Solo para mostrar mientras carga la API: el precio que se cobra lo decide el servidor.
const prices = ref<Record<PlanId, number>>({ monthly: 37, semester: 246, annual: 297 })
const regular = ref<Record<PlanId, number>>({ monthly: 37, semester: 246, annual: 397 })
const presale = ref({ active: true, deadline: '2027-01-15T23:59:59-05:00' })
const MONTHS: Record<PlanId, number> = { monthly: 1, semester: 6, annual: 12 }
const acceptedTerms = ref(false)
const termsBox = ref<HTMLInputElement | null>(null)

const basics = reactive<IntakeBasics>({ name: '', age: null, heightCm: null, weightKg: null, city: '', country: '', whatsapp: '', email: '' })
const answers = reactive<IntakeAnswers>({ goal: '', bodyResponse: '', experience: '', place: '', days: '', conditions: [], otherCondition: '', injuryDescription: '', hasMedicalAuthorization: false, food: '', blocker: '' })
const website = ref('') // honeypot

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

onMounted(async () => {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
    if (saved?.basics) Object.assign(basics, saved.basics)
    if (saved?.answers) Object.assign(answers, saved.answers)
  } catch { /* sin almacenamiento: se empieza en blanco */ }
  try {
    const { data } = await coachingService.plans()
    presale.value = data.data.presale
    for (const p of data.data.plans) {
      prices.value[p.id] = p.price
      regular.value[p.id] = p.regularPrice
    }
  } catch { /* se quedan los precios de referencia */ }
})

watch([basics, answers], () => {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ basics, answers })) } catch { /* ignorar */ }
}, { deep: true })

async function goTo(next: number) {
  error.value = ''
  step.value = next
  await nextTick()
  formSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  stepHeading.value?.focus({ preventScroll: true })
}

function startWith(id?: PlanId) {
  if (id) plan.value = id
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
    plan.value = data.data.suggestedPlan
    box.value = null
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
  sending.value = true
  error.value = ''
  box.value = null
  try {
    const { data } = await coachingService.checkout(intakeId.value, plan.value, acceptedTerms.value)
    box.value = data.data
    try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignorar */ }
    if (typeof fbq !== 'undefined') fbq('track', 'InitiateCheckout', { value: data.data.displayAmount, currency: 'USD', content_name: `Asesoría ${selectedPlanCopy.value.name}` })
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No pudimos abrir el pago. Inténtalo otra vez.'
  } finally {
    sending.value = false
  }
}

watch(plan, () => { box.value = null })

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`
const isPresale = (id: PlanId) => presale.value.active && prices.value[id] < regular.value[id]
const perMonth = (id: PlanId) => money(Math.round((prices.value[id] / MONTHS[id]) * 100) / 100)
const dateLabel = (d: Date) => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' })
const deadlineLabel = computed(() => dateLabel(new Date(presale.value.deadline)))
const afterLabel = computed(() => dateLabel(new Date(new Date(presale.value.deadline).getTime() + 60_000)))
const presalePlans = computed(() => PLAN_COPY.filter((p) => isPresale(p.id)))
</script>

<template>
  <div class="coaching">
    <section class="hero">
      <figure class="hero__photo">
        <img :src="scarlett('heroine', { w: 1200 })" alt="Scarlett Córdova" width="1200" height="1500" fetchpriority="high" />
      </figure>
      <div class="hero__copy">
        <h1>Asesorías<br /><em>online.</em></h1>
        <p>Entrena con Scarlett. Respondes 7 preguntas y tu plan se arma según tus respuestas: nada es igual para todas.</p>
        <p v-for="p in presalePlans" :key="p.id" class="hero__presale">
          <strong>Preventa hasta el {{ deadlineLabel }}</strong>
          {{ p.name }} a {{ money(prices[p.id]) }} en lugar de <s>{{ money(regular[p.id]) }}</s>. Desde el {{ afterLabel }} vuelve a su precio normal.
        </p>
        <a href="#formulario" class="solid-link" @click.prevent="startWith()">Empezar <span aria-hidden="true">↓</span></a>
      </div>
    </section>

    <section class="plans section" aria-labelledby="plans-title">
      <h2 id="plans-title">Tres planes.</h2>
      <p class="plans__lead">Mensual para probar, semestral para avanzar, anual para tener a Scarlett cerca.</p>
      <div class="plans__list">
        <article v-for="p in PLAN_COPY" :key="p.id" class="plan" :class="{ 'plan--vip': p.id === 'annual' }">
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
          <button type="button" class="plan__cta" @click="startWith(p.id)">Quiero el {{ p.name }}</button>
        </article>
      </div>
    </section>

    <section id="formulario" ref="formSection" class="intake section" aria-labelledby="intake-title">
      <div class="intake__card">
        <div v-if="step >= 1 && step <= TOTAL" class="intake__progress">
          <label for="intake-progress">Pregunta {{ step }} de {{ TOTAL }}</label>
          <progress id="intake-progress" :max="TOTAL" :value="step" />
        </div>

        <!-- Paso 0: datos básicos -->
        <form v-if="step === 0" class="intake__form" novalidate @submit.prevent="onStepSubmit">
          <h2 id="intake-title" ref="stepHeading" tabindex="-1">Tus datos</h2>
          <div class="hp" aria-hidden="true">
            <label for="website">No llenar</label>
            <input id="website" v-model="website" name="website" tabindex="-1" autocomplete="off" />
          </div>
          <div class="field">
            <label for="f-name">Nombre completo</label>
            <input id="f-name" v-model.trim="basics.name" name="name" autocomplete="name" required maxlength="120" enterkeyhint="next" />
          </div>
          <div class="field-row">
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
          <div class="field-row">
            <div class="field">
              <label for="f-city">Ciudad</label>
              <input id="f-city" v-model.trim="basics.city" name="city" autocomplete="address-level2" required enterkeyhint="next" />
            </div>
            <div class="field">
              <label for="f-country">País</label>
              <input id="f-country" v-model.trim="basics.country" name="country" autocomplete="country-name" required enterkeyhint="next" />
            </div>
          </div>
          <div class="field">
            <label for="f-whatsapp">WhatsApp</label>
            <input id="f-whatsapp" v-model.trim="basics.whatsapp" name="whatsapp" type="tel" autocomplete="tel" required minlength="7" enterkeyhint="next" />
          </div>
          <div class="field">
            <label for="f-email">Correo</label>
            <input id="f-email" v-model.trim="basics.email" name="email" type="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" required enterkeyhint="next" />
            <small>Aquí te llega tu acceso cuando se confirme el pago.</small>
          </div>
          <div class="intake__actions">
            <button type="submit" class="solid-link">Siguiente <span aria-hidden="true">→</span></button>
          </div>
        </form>

        <!-- Pasos 1..7: preguntas -->
        <form v-else-if="step <= TOTAL" :key="step" class="intake__form" @submit.prevent="onStepSubmit">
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
        <div v-else class="intake__form">
          <h2 ref="stepHeading" tabindex="-1">Tu plan, {{ basics.name.split(' ')[0] }}.</h2>
          <p v-if="suggestedPlan" class="intake__lead">
            Según tus respuestas te recomendamos el plan <strong>{{ PLAN_COPY.find((p) => p.id === suggestedPlan)?.name }}</strong>. Puedes elegir otro.
          </p>
          <fieldset class="question">
            <legend class="visually-hidden">Elige tu plan</legend>
            <div class="options">
              <template v-for="p in PLAN_COPY" :key="p.id">
                <input :id="`plan-${p.id}`" v-model="plan" type="radio" class="visually-hidden" name="plan" :value="p.id" />
                <label :for="`plan-${p.id}`" class="option option--plan">
                  <span>{{ p.name }}<em v-if="p.id === suggestedPlan"> · recomendado</em><small v-if="isPresale(p.id)" class="option__presale">Preventa · antes {{ money(regular[p.id]) }}</small></span>
                  <strong>{{ money(prices[p.id]) }} <small>{{ p.period }}</small></strong>
                </label>
              </template>
            </div>
          </fieldset>

          <div v-if="!box" class="terms">
            <input id="f-terms" ref="termsBox" v-model="acceptedTerms" type="checkbox" name="acceptedTerms" required />
            <label for="f-terms">Acepto los <RouterLink :to="{ name: 'terms' }" target="_blank">términos y condiciones</RouterLink></label>
          </div>
          <p v-if="error" class="intake__error" role="alert">{{ error }}</p>
          <div v-if="!box" class="intake__actions">
            <button type="button" class="ghost-link" @click="goTo(TOTAL)">← Atrás</button>
            <button type="button" class="solid-link" :disabled="sending" @click="preparePayment">
              {{ sending ? 'Abriendo pago…' : `Pagar ${money(prices[plan])}` }} <span aria-hidden="true">→</span>
            </button>
          </div>
          <div v-else class="intake__pay" role="status">
            <p>Asesoría {{ selectedPlanCopy.name }} · <strong>{{ money(box.displayAmount) }} USD</strong> · {{ selectedPlanCopy.note }}</p>
            <PayphoneBox :key="box.clientTransactionId" :config="box" @error="error = $event" />
            <small>Pago seguro con PayPhone. Visa · Mastercard · Diners · Discover</small>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.coaching {
  background: $lpb-paper;
  color: $lpb-black;
  padding-top: 88px;
  h1, h2, h3 { font-family: $font-display; font-weight: 400; letter-spacing: -.045em; line-height: 1.05; text-wrap: balance; }
  em { font-weight: 350; }
  p { line-height: 1.7; }
}

.section { width: min(1180px, 100% - 32px); margin-inline: auto; padding-block: clamp(4rem, 8vw, 7rem); }

.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  background: $lpb-cream;
  &__photo { flex: 1 1 420px; margin: 0; img { display: block; width: 100%; height: clamp(420px, 70vh, 760px); object-fit: cover; object-position: center 20%; } }
  &__copy {
    flex: 1 1 380px;
    padding: clamp(2.5rem, 6vw, 6rem) clamp(16px, 5vw, 5rem);
    h1 { font-size: clamp(3.6rem, 8vw, 7.5rem); }
    p { max-width: 38ch; margin-block: 1.5rem 2rem; color: $lpb-graphite; }
  }
}

.solid-link {
  display: inline-flex; align-items: center; justify-content: space-between; gap: 2rem;
  background: $lpb-black; color: $lpb-paper; border: 0; padding: 1rem 1.4rem; min-height: 52px;
  font: inherit; font-size: .9rem; cursor: pointer; transition: background .25s;
  &:hover:not(:disabled) { background: $lpb-green; }
  &:disabled { opacity: .6; cursor: progress; }
}
.ghost-link { background: none; border: 0; font: inherit; font-size: .9rem; color: $lpb-graphite; min-height: 48px; padding-inline: .5rem; cursor: pointer; &:hover { color: $lpb-black; } }
:is(.solid-link, .ghost-link, .plan__cta, .option):focus-visible,
input:focus-visible + .option { outline: 2px solid $lpb-green; outline-offset: 3px; }

.plans {
  h2 { font-size: clamp(2.4rem, 5vw, 4.4rem); }
  &__lead { color: $lpb-muted; margin-top: .75rem; max-width: 52ch; }
  &__list { display: flex; flex-wrap: wrap; gap: 1.25rem; margin-top: 3rem; }
}
.plan {
  flex: 1 1 300px;
  display: flex; flex-direction: column;
  background: $lpb-cream; padding: clamp(1.5rem, 3vw, 2.25rem);
  &__tag { font-family: $font-mono; font-size: .72rem; text-transform: uppercase; letter-spacing: .12em; color: $lpb-muted; }
  h3 { font-size: clamp(2rem, 3vw, 2.6rem); margin-top: .5rem; }
  &__price { font-family: $font-display; font-size: clamp(2.6rem, 4vw, 3.4rem); margin-top: 1rem; small { font-family: $font-sans; font-size: .9rem; color: $lpb-muted; } }
  &__for { color: $lpb-graphite; font-size: .92rem; }
  ul { list-style: none; padding: 0; margin: 1.5rem 0 2rem; display: flex; flex-direction: column; gap: .6rem; font-size: .9rem; color: $lpb-graphite;
    li { padding-left: 1.4rem; position: relative; &::before { content: '✓'; position: absolute; left: 0; color: $lpb-green; } } }
  &__cta { margin-top: auto; align-self: flex-start; background: $lpb-black; color: $lpb-paper; border: 0; padding: .9rem 1.3rem; min-height: 48px; font: inherit; font-size: .88rem; cursor: pointer; &:hover { background: $lpb-green; } }
  &--vip { background: $lpb-black; color: $lpb-paper;
    .plan__tag, .plan__price small { color: $lpb-gold; }
    .plan__for, ul { color: rgba($lpb-white, .78); }
    .plan__cta { background: $lpb-gold; color: $lpb-black; &:hover { background: $lpb-white; } } }
}

.intake {
  scroll-margin-top: 88px;
  &__card { max-width: 680px; margin-inline: auto; background: $lpb-white; padding: clamp(1.5rem, 5vw, 3rem); box-shadow: 0 24px 60px -30px rgba($lpb-black, .25); }
  &__form { display: flex; flex-direction: column; gap: 1.25rem; h2 { font-size: clamp(2rem, 4vw, 2.8rem); outline: none; } }
  &__progress { display: flex; flex-direction: column; gap: .5rem; margin-bottom: 1.5rem; font-family: $font-mono; font-size: .75rem; color: $lpb-muted;
    progress { width: 100%; height: 4px; appearance: none; border: 0; background: $lpb-cream; accent-color: $lpb-green;
      &::-webkit-progress-bar { background: $lpb-cream; } &::-webkit-progress-value { background: $lpb-green; transition: width .3s; } &::-moz-progress-bar { background: $lpb-green; } } }
  &__actions { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-top: .5rem; flex-wrap: wrap; > .solid-link:only-child { margin-left: auto; } }
  &__lead { color: $lpb-graphite; }
  &__error { color: $alert-error; background: $alert-error-bg; padding: .75rem 1rem; font-size: .9rem; }
  &__pay { display: flex; flex-direction: column; gap: 1rem; small { color: $lpb-muted; font-size: .78rem; } }
}

.field { display: flex; flex-direction: column; gap: .35rem; flex: 1 1 90px; min-width: 0;
  label { font-size: .85rem; font-weight: 600; }
  small { color: $lpb-muted; font-size: .78rem; }
  input, textarea { font: inherit; font-size: max(1rem, 1em); padding: .8rem .9rem; min-height: 48px; border: 1px solid #8a827a; background: $lpb-paper; color: $lpb-black; border-radius: 0;
    &:focus-visible { outline: 2px solid $lpb-green; outline-offset: 1px; border-color: $lpb-black; }
    &:user-invalid { border-color: $alert-error; } }
}
.field-row { display: flex; flex-wrap: wrap; gap: 1rem; }

.question { border: 0; padding: 0; margin: 0; min-width: 0;
  legend { display: flex; flex-direction: column; gap: .35rem; margin-bottom: 1rem; padding: 0; }
  &__title { font-family: $font-display; font-size: clamp(1.7rem, 3.6vw, 2.4rem); letter-spacing: -.035em; line-height: 1.1; outline: none; }
  &__hint { font-size: .8rem; color: $lpb-muted; }
  & + & { margin-top: 1rem; }
}
.options { display: flex; flex-direction: column; gap: .6rem; }
.option {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  min-height: 56px; padding: .9rem 1.1rem; background: $lpb-cream; cursor: pointer; font-size: .95rem; line-height: 1.4;
  transition: background .18s, color .18s;
  &:hover { background: #ebe3d8; }
  &--plan { strong { font-family: $font-display; font-size: 1.5rem; font-weight: 400; white-space: nowrap; small { font-family: $font-sans; font-size: .75rem; } } em { font-style: normal; color: $lpb-green; } }
}
input:checked + .option { background: $lpb-black; color: $lpb-paper; em { color: $lpb-gold; } }

.notice { background: $lpb-cream; padding: 1rem 1.1rem; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem;
  p { flex-basis: 100%; font-size: .9rem; margin: 0 0 .25rem; }
  input { width: 22px; height: 22px; accent-color: $lpb-black; }
  label { font-size: .9rem; padding-block: .5rem; } }

.visually-hidden { position: absolute; clip-path: inset(50%); overflow: hidden; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; white-space: nowrap; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }

.hero__presale { background: $lpb-black; color: $lpb-paper; padding: 1rem 1.1rem; max-width: 42ch; font-size: .92rem; line-height: 1.55;
  strong { display: block; color: $lpb-gold; font-family: $font-mono; font-size: .72rem; text-transform: uppercase; letter-spacing: .1em; margin-bottom: .25rem; } s { opacity: .7; } }
.plan__badge { align-self: flex-start; margin-top: 1rem; background: $lpb-green; color: $lpb-white; font-size: .72rem; font-weight: 600; padding: .3rem .7rem; }
.plan__price s { font-size: .55em; opacity: .55; margin-right: .2em; }
.plan__month { font-size: .88rem; font-weight: 600; margin-top: .25rem; }
.plan__after { font-size: .8rem; color: $lpb-muted; }
.plan--vip .plan__after { color: rgba($lpb-white, .65); }
.option__presale { display: block; font-size: .75rem; color: $lpb-green; margin-top: .15rem; }
input:checked + .option .option__presale { color: $lpb-gold; }
.terms { display: flex; align-items: center; gap: .6rem; font-size: .92rem;
  input { width: 22px; height: 22px; flex-shrink: 0; accent-color: $lpb-black; }
  label { padding-block: .6rem; } a { text-decoration: underline; } }

// Celular: acciones a todo el ancho, al alcance del pulgar.
@media (max-width: 700px) {
  .coaching { padding-top: 76px; }
  .hero__photo img { height: 62vh; }
  .section { width: calc(100% - 32px); }
  .intake { width: 100%; padding-top: 1rem; }
  .intake__card { padding: 1.5rem 16px 2rem; box-shadow: none; }
  .intake__actions { flex-wrap: nowrap; > .solid-link { flex: 1 1 auto; justify-content: center; gap: 1rem; } }
  .plan__cta, .hero__copy .solid-link { width: 100%; justify-content: center; }
  .option { min-height: 58px; font-size: 1rem; }
}

@media (prefers-reduced-motion: reduce) { .option, .solid-link, progress::-webkit-progress-value { transition: none; } }
</style>
