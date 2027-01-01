import { openCheckout } from '@/services/academyMeta'
/**
 * Estado y lógica del formulario de asesorías (/asesorias): datos básicos, preguntas,
 * plan y pago. La vista lo crea con provideCoachingIntake() y los pasos lo leen con
 * useCoachingIntake(), así todos comparten el mismo estado.
 */
import { computed, inject, nextTick, onMounted, provide, reactive, ref, watch, type InjectionKey } from 'vue'
import { useRoute } from 'vue-router'
import { QUESTIONS, PLAN_COPY, INJURY_IDS, type PlanId, type Question } from '@/config/coaching'
import { coachingService, type Coupon, type IntakeAnswers, type IntakeBasics, type PendingIntake } from '@/services/coachingService'
import type { PaymentBoxConfig } from '@/services/paymentService'
import { usePresale } from '@/composables/usePresale'
import { COUNTRIES, countryByCode, guessCountry } from '@/config/countries'
import { useCoachingPricing } from './useCoachingPricing'

const DRAFT_KEY = 'coaching-intake-draft'
const SAVED_KEY = 'coaching-intake-saved'
export const TOTAL = QUESTIONS.length
const paidSteps = [
  [QUESTIONS[0]![0]!, QUESTIONS[2]![0]!],
  QUESTIONS[3]!,
  QUESTIONS[4]!,
  QUESTIONS[6]!,
]

function createIntake(paidFlow = false) {
  const completed = ref(false)
  const presaleState = usePresale()
  const { available } = presaleState
  const route = useRoute()

  /** Modo enfocado: al empezar, el formulario ocupa la pantalla y se esconden hero y planes. */
  const flowOpen = ref(false)
  const acceptedTerms = ref(false)
  /** Casilla aparte y sin marcar: Payphone exige consentimiento explícito para guardar la tarjeta y renovar. */
  const acceptedRecurring = ref(false)
  const trialAvailable = computed(() => presaleState.status.value === 'ready' && !presaleState.presale.value.active)
  const trialChoice = ref(false)
  const trial = computed({
    get: () => trialAvailable.value && trialChoice.value,
    set: (value: boolean) => { trialChoice.value = value },
  })
  /** Llegó desde un correo de seguimiento: su formulario ya está guardado. */
  const resumed = ref(false)
  const coupon = ref<Coupon | null>(null)
  const pricing = useCoachingPricing(coupon)

  const basics = reactive<IntakeBasics>({ name: '', age: null, heightCm: null, weightKg: null, city: '', country: '', whatsapp: '', email: '' })
  const answers = reactive<IntakeAnswers>({ goal: '', bodyResponse: '', experience: '', place: '', days: '', conditions: [], otherCondition: '', injuryDescription: '', hasMedicalAuthorization: false, food: '', blocker: '' })
  const website = ref('') // honeypot

  const countryCode = ref(guessCountry())
  const country = computed(() => countryByCode(countryCode.value))
  const phoneRaw = ref('')
  const phoneTouched = ref(false)
  /** El selector completo solo aparece con «Otro país» o si su país no está en las banderas. */
  const otherCountry = ref(false)
  const emailHint = ref<string | null>(null)
  watch(country, (c) => { basics.country = c.name }, { immediate: true })

  /** 0 = datos básicos, 1..7 = preguntas, 8 = plan y pago */
  const step = ref(0)
  const intakeId = ref<string | null>(null)
  const suggestedPlan = ref<PlanId | null>(null)
  const plan = ref<PlanId>('quarterly')
  const box = ref<PaymentBoxConfig | null>(null)
  const sending = ref(false)
  const error = ref('')
  const stepHeading = ref<HTMLElement | null>(null)
  const formSection = ref<HTMLElement | null>(null)
  /** Ref por función: cada paso marca aquí su título para enfocarlo. */
  const setHeading = (el: unknown) => { stepHeading.value = (el as HTMLElement | null) ?? null }
  const setFormSection = (el: unknown) => { formSection.value = (el as HTMLElement | null) ?? null }

  const total = paidFlow ? paidSteps.length : TOTAL
  const questionGroup = computed<Question[]>(() => (paidFlow ? paidSteps : QUESTIONS)[step.value - 1] ?? [])
  if (paidFlow) {
    answers.bodyResponse = 'unknown'
    answers.food = 'skip'
  }
  const needsInjury = computed(() => answers.conditions.some((c) => INJURY_IDS.includes(c)))
  const isPostpartum = computed(() => answers.conditions.includes('pregnancy_postpartum'))
  const selectedPlanCopy = computed(() => PLAN_COPY.find((p) => p.id === plan.value)!)
  const started = computed(() => flowOpen.value || step.value > 0)

  async function resumeFromEmail() {
    const f = route.query.f, t = route.query.t
    if (typeof f !== 'string' || typeof t !== 'string') return
    try {
      const { data } = await coachingService.resume(f, t)
      intakeId.value = data.data.intakeId
      suggestedPlan.value = data.data.suggestedPlan
      plan.value = bestPlan(data.data.suggestedPlan)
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
    if (paidFlow) return
    resumeFromEmail()
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
      if (saved?.basics) Object.assign(basics, saved.basics)
      if (saved?.answers) Object.assign(answers, saved.answers)
      if (answers.place === 'home_none') answers.place = ''
      if (saved?.countryCode) countryCode.value = saved.countryCode
      if (saved?.phoneRaw) phoneRaw.value = saved.phoneRaw
    } catch { /* sin almacenamiento: se empieza en blanco */ }
    if (route.query.empezar) startWith(undefined, true)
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
    if (available.value[id]) return id
    return available.value.semester ? 'semester' : PLAN_COPY.find((p) => available.value[p.id])?.id ?? id
  }

  function exitFlow() {
    flowOpen.value = false
    step.value = 0
    nextTick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  }

  if (!paidFlow) watch([basics, answers, countryCode, phoneRaw], () => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ basics, answers, countryCode: countryCode.value, phoneRaw: phoneRaw.value })) } catch { /* ignorar */ }
  }, { deep: true })
  // Con la transición el paso nuevo se monta después de que sale el anterior: ahí se enfoca.
  function focusStep() { stepHeading.value?.focus({ preventScroll: true }) }

  async function goTo(next: number) {
    error.value = ''
    step.value = next
    await nextTick()
    formSection.value?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    stepHeading.value?.focus({ preventScroll: true })
  }

  /** Mientras el hero y los planes se desvanecen, antes de mostrar el formulario. */
  const leaving = ref(false)

  async function startWith(id?: PlanId, instant = false) {
    if (id && available.value[id]) plan.value = id
    if (flowOpen.value || leaving.value) return goTo(step.value)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!instant && !reduced) {
      leaving.value = true
      await new Promise((r) => setTimeout(r, 240))
    }
    flowOpen.value = true
    leaving.value = false
    await nextTick()
    window.scrollTo({ top: 0, behavior: 'instant' })
    stepHeading.value?.focus({ preventScroll: true })
  }

  /** El paso 0 valida el teléfono antes de llamar aquí (ver StepBasics). */
  function onStepSubmit(event: Event) {
    const form = event.target as HTMLFormElement
    if (!form.reportValidity()) return
    if (questionGroup.value.some(q => q.key === 'conditions') && answers.conditions.length === 0) {
      error.value = 'Marca al menos una opción (o «Ninguna»).'
      return
    }
    if (step.value < total) goTo(step.value + 1)
    else submitIntake()
  }

  // Volver desde el plan y avanzar sin cambios reutiliza el registro y sus eventos.
  let lastSubmission = ''
  async function submitIntake() {
    if (sending.value) return
    sending.value = true
    error.value = ''
    try {
      const payload = {
        basics: { ...basics, weightKg: Number(String(basics.weightKg).replace(',', '.')) },
        answers: {
          ...answers,
          otherCondition: answers.conditions.includes('other') ? answers.otherCondition : undefined,
          injuryDescription: needsInjury.value ? answers.injuryDescription : undefined,
          hasMedicalAuthorization: isPostpartum.value ? answers.hasMedicalAuthorization : undefined,
        },
        website: website.value,
      }
      if (paidFlow) {
        if (completed.value) return
        const days = payload.answers.days
        if (days === '2' || days === '3') {
          payload.answers.days = '2-3'
          payload.answers.daysPerWeek = days === '2' ? 2 : 3
        }
        const { data } = await coachingService.finishIntake({ basics: payload.basics, answers: payload.answers })
        if (!data.data.intakeId) throw new Error('No se pudo confirmar el cuestionario.')
        completed.value = true
        return
      }
      const fingerprint = JSON.stringify(payload)
      if (intakeId.value && lastSubmission === fingerprint) return goTo(TOTAL + 1)
      const { data } = await coachingService.submit(payload)
      if (!data.data.intakeId) throw new Error('No se pudo confirmar el registro.')
      lastSubmission = fingerprint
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

  async function preparePayment(termsBox: HTMLInputElement | null) {
    if (!intakeId.value || sending.value || presaleState.status.value !== 'ready') return
    if (!acceptedTerms.value) {
      error.value = 'Acepta los términos y condiciones para continuar.'
      termsBox?.focus()
      return
    }
    // La pulsación autoriza solo la oferta que se muestra junto al botón.
    acceptedRecurring.value = true
    sending.value = true
    error.value = ''
    box.value = null
    try {
      // Vuelve a verificar el importe que la alumna acaba de autorizar antes de abrir PayPhone.
      const chosen = plan.value
      const acceptedPrice = pricing.finalPrice(chosen)
      await presaleState.recheck()
      if (!acceptedTerms.value || !acceptedRecurring.value) return
      if (presaleState.status.value !== 'ready' || chosen !== plan.value ||
          !available.value[chosen] || acceptedPrice !== pricing.finalPrice(chosen)) {
        acceptedRecurring.value = false
        error.value = 'La oferta cambió o no se pudo verificar. Revisa el plan y autoriza el importe actualizado.'
        return
      }
      const { data } = await coachingService.checkout(intakeId.value, chosen, acceptedPrice, acceptedTerms.value, acceptedRecurring.value, coupon.value?.code, trial.value)
      if (!acceptedTerms.value || !acceptedRecurring.value || chosen !== plan.value || data.data.amount !== Math.round((trial.value ? 1 : acceptedPrice) * 100)) throw new Error('La oferta cambió. Revisa el importe antes de volver a pagar.')
      box.value = data.data
      try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignorar */ }
      openCheckout(data.data.metaCheckoutId, chosen, data.data.displayAmount)
    } catch (err: unknown) {
      const e = err as { message?: string; status?: number }
      if (e.status === 409) { try { localStorage.removeItem(SAVED_KEY) } catch { /* ignorar */ } }
      error.value = e.message || 'No pudimos abrir el pago. Inténtalo otra vez.'
    } finally {
      sending.value = false
    }
  }

  watch([presaleState.status, available], ([state]) => {
    if (state === 'ready' && !available.value[plan.value]) plan.value = bestPlan(plan.value)
  }, { deep: true })

  watch([plan, trial, () => pricing.finalPrice(plan.value)], () => {
    box.value = null
    acceptedRecurring.value = false
  })

  return {
    ...presaleState, ...pricing, paidFlow, completed,
    flowOpen, acceptedTerms, trialAvailable, trial, resumed, coupon, basics, answers, website,
    countryCode, country, phoneRaw, phoneTouched, otherCountry, emailHint,
    step, intakeId, suggestedPlan, plan, box, sending, error, stepHeading, formSection, setHeading, setFormSection,
    total, questionGroup, needsInjury, isPostpartum, selectedPlanCopy, started, leaving,
    exitFlow, focusStep, goTo, startWith, onStepSubmit, preparePayment,
  }
}

export type CoachingIntake = ReturnType<typeof createIntake>
const KEY: InjectionKey<CoachingIntake> = Symbol('coaching-intake')

/** La vista crea el estado una vez y lo comparte con sus secciones y pasos. */
export function provideCoachingIntake(profile?: PendingIntake): CoachingIntake {
  const intake = createIntake(Boolean(profile))
  if (profile) {
    intake.countryCode.value = COUNTRIES.find(c => c.name === profile.country)?.code ?? 'EC'
    const { routine, ...basics } = profile
    Object.assign(intake.basics, basics)
    if (routine) {
      intake.answers.place = routine.place
      intake.answers.goal = routine.goal === 'glutes' ? 'muscle' : routine.goal === 'strength' ? 'strength' : ''
      intake.answers.experience = routine.experience === 'beginner' ? 'never' : ''
    }
  }
  provide(KEY, intake)
  return intake
}

export function useCoachingIntake(): CoachingIntake {
  const intake = inject(KEY)
  if (!intake) throw new Error('useCoachingIntake() necesita provideCoachingIntake() en CoachingView')
  return intake
}
