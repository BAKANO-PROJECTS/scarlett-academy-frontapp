import { checkoutMeasurement } from './academyMeta'
import APIBase from './httpBase'
import type { ApiResponse } from './authService'
import type { PaymentBoxConfig } from './paymentService'
import type { PaidWelcome, PlanId } from '@/config/coaching'

export interface CoachingPlan { id: PlanId; name: string; months: number; price: number; regularPrice: number; isPresale: boolean; bonusDays?: number; available?: boolean }
export interface CoachingPresale { active: boolean; deadline: string; prices: Partial<Record<PlanId, number>>; onlyPresale?: boolean }
export interface RoutineAnswers {
  place: 'home_equipment' | 'gym'
  goal: 'glutes' | 'full' | 'strength'
  experience: 'beginner' | 'returning' | 'regular'
}
export type RoutineMailState = 'queued' | 'sent' | 'delivered' | 'failed' | 'unavailable'
export interface RoutineSession extends RoutineAnswers {
  rows: { exercise: string; sets: string; guidance: string; clip: string | null }[]
  completedFirst: boolean
  reference: string
  marketing?: boolean
  mailState?: RoutineMailState
}
export interface RoutineCheckout {
  name: string
  email: string
  reference: string
  completedFirst: boolean
}
export type PendingIntake = Pick<IntakeBasics, 'name' | 'email' | 'city' | 'country'> & {
  routine?: RoutineAnswers & { completedFirst: boolean }
}
export interface MyCoaching {
  welcome?: PaidWelcome | null
  pendingIntake?: PendingIntake | null
  name: string
  accessUntil: string | null
  intake: {
    status: 'submitted' | 'checkout' | 'paid'
    plan: string | null
    suggestedPlan: string
    paidAt: string | null
    reviewed: boolean
    createdAt: string
    answers: { goal: string; place: string; days: string; daysPerWeek?: 2 | 3 }
  } | null
}
export interface Coupon { code: string; percent: number; validUntil: string }
export interface PlansResponse { presale: CoachingPresale; plans: CoachingPlan[] }

export interface IntakeBasics {
  name: string
  age: number | null
  heightCm: number | null
  weightKg: number | null
  city: string
  country: string
  whatsapp: string
  email: string
}

export interface IntakeAnswers {
  goal: string
  bodyResponse: string
  experience: string
  place: string
  days: string
  daysPerWeek?: 2 | 3
  conditions: string[]
  otherCondition?: string
  injuryDescription?: string
  hasMedicalAuthorization?: boolean
  food: string
  blocker: string
}

export interface CoachingIntake {
  _id: string
  basics: IntakeBasics
  answers: IntakeAnswers
  alerts: string[]
  suggestedPlan: PlanId
  archetype: string | null
  chosenPlan: PlanId | null
  status: 'submitted' | 'checkout' | 'paid'
  paidAt: string | null
  reviewedAt: string | null
  couponUsed?: string | null
  plan?: { status: 'review' | 'active'; title: string; place: 'gym' | 'home' } | null
  followUp?: { lastDay: number; unsubscribedAt: string | null; coupons: Coupon[] }
  createdAt: string
}

class CoachingService extends APIBase {
  createRoutine(payload: RoutineAnswers & { name: string; email: string; marketing: boolean; visitId?: string }) {
    return this.post<ApiResponse<RoutineSession>>('coaching/routine', { ...payload, ...checkoutMeasurement() },
      { 'Content-Type': 'application/json' })
  }

  resumeRoutine(reference: string) {
    return this.post<ApiResponse<Omit<RoutineSession, 'reference'>>>('coaching/routine/resume', { reference },
      { 'Content-Type': 'application/json' })
  }

  routineMail(reference: string) {
    return this.post<ApiResponse<{ state: RoutineMailState }>>('coaching/routine/mail', { reference },
      { 'Content-Type': 'application/json' }, { timeout: 5000 })
  }

  routineVideo(reference: string) {
    return this.post<ApiResponse<{ url: string; duration: number }>>('coaching/routine/video', { reference },
      { 'Content-Type': 'application/json' }, { timeout: 6000 })
  }

  completeFirst(reference: string) {
    return this.post('coaching/routine/progress', { reference, completedFirst: true }, { 'Content-Type': 'application/json' })
  }

  plans() {
    return this.get<ApiResponse<PlansResponse>>('coaching/plans')
  }

  buyPlan(payload: PendingIntake & {
    routineReference?: string; completedFirst?: boolean; checkoutFollowUp?: boolean
    origin?: { channel: string; creative: string }
    plan: PlanId; expectedPrice: number; expectedBonusDays?: number; visitId?: string; trial: boolean; acceptedTerms: boolean; acceptedRecurring: boolean
  }) {
    return this.post<ApiResponse<PaymentBoxConfig & { isNewUser: boolean }>>('coaching/checkout', { ...payload, ...checkoutMeasurement() })
  }

  finishIntake(payload: { basics: IntakeBasics; answers: IntakeAnswers }) {
    return this.post<ApiResponse<{ intakeId: string }>>('coaching/mine/intake', payload)
  }

  submit(payload: { basics: IntakeBasics; answers: IntakeAnswers; website: string }) {
    return this.post<ApiResponse<{ intakeId: string; suggestedPlan: PlanId }>>('coaching/intakes', payload)
  }

  checkout(intakeId: string, plan: PlanId, expectedPrice: number, acceptedTerms: boolean, acceptedRecurring: boolean, coupon?: string, trial = false) {
    return this.post<ApiResponse<PaymentBoxConfig>>(`coaching/intakes/${intakeId}/checkout`, { plan, expectedPrice, acceptedTerms, acceptedRecurring, coupon, trial, ...checkoutMeasurement() })
  }

  /** "Mi asesoría" de la clienta con sesión. */
  mine() {
    return this.get<ApiResponse<MyCoaching>>('coaching/mine')
  }

  /** Retomar el plan desde un correo de seguimiento. */
  resume(intakeId: string, token: string) {
    return this.get<ApiResponse<{ intakeId: string; name: string; suggestedPlan: PlanId; coupon: Coupon | null }>>(
      `coaching/intakes/${intakeId}/retomar`, undefined, { params: { t: token } },
    )
  }

  adminList(filters: { status?: string; alerts?: string } = {}) {
    return this.get<ApiResponse<{ intakes: CoachingIntake[] }>>('admin/coaching/intakes', undefined, { params: filters })
  }

  adminReview(id: string, reviewed: boolean) {
    return this.put<ApiResponse<{ intake: CoachingIntake }>>(`admin/coaching/intakes/${id}/review`, { reviewed })
  }

  adminUpdatePrices(payload: { regular: Record<PlanId, number>; presale: { deadline: string; prices: Partial<Record<PlanId, number | ''>>; onlyPresale?: boolean } }) {
    return this.put<ApiResponse<PlansResponse>>('admin/coaching/prices', payload)
  }
}

export const coachingService = new CoachingService()
