import APIBase from './httpBase'
import { resolveAcademyApiUrl } from '@/config/api'
import type { ApiResponse } from './authService'
import type { PaymentBoxConfig } from './paymentService'
import type { PlanId } from '@/config/coaching'

export interface CoachingPlan { id: PlanId; name: string; months: number; price: number }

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
  createdAt: string
}

class CoachingService extends APIBase {
  constructor() {
    super(resolveAcademyApiUrl())
  }

  plans() {
    return this.get<ApiResponse<{ plans: CoachingPlan[] }>>('coaching/plans')
  }

  submit(payload: { basics: IntakeBasics; answers: IntakeAnswers; website: string }) {
    return this.post<ApiResponse<{ intakeId: string; suggestedPlan: PlanId }>>('coaching/intakes', payload)
  }

  checkout(intakeId: string, plan: PlanId) {
    return this.post<ApiResponse<PaymentBoxConfig>>(`coaching/intakes/${intakeId}/checkout`, { plan })
  }

  adminList(filters: { status?: string; alerts?: string } = {}) {
    return this.get<ApiResponse<{ intakes: CoachingIntake[] }>>('admin/coaching/intakes', undefined, { params: filters })
  }

  adminReview(id: string, reviewed: boolean) {
    return this.put<ApiResponse<{ intake: CoachingIntake }>>(`admin/coaching/intakes/${id}/review`, { reviewed })
  }

  adminUpdatePrices(prices: Record<PlanId, number>) {
    return this.put<ApiResponse<{ plans: CoachingPlan[] }>>('admin/coaching/prices', prices)
  }
}

export const coachingService = new CoachingService()
