import APIBase from './httpBase'
import type { ApiResponse } from './authService'
import type { PlanId } from '@/config/coaching'

export const LABELS = {
  control: 'Elegir mi plan',
  clarity: 'Ver planes y precios',
  action: 'Comparar planes',
} as const
export type Variant = keyof typeof LABELS
export type OfferLayout = 'sample' | 'offer'
type Counts = { views: number; selections: number; checkouts: number; purchases: number }
type Decision = {
  stage: 'baseline' | 'testing' | 'winner' | 'hold'
  active: Variant
  challenger: Variant | null
  since: string
  reason: string
}
export type ConversionReport = {
  offer: 'presale' | 'regular'
  today: string
  decision: Decision
  stats: Record<Variant, Counts>
  layouts?: Record<OfferLayout, Counts>
  checkouts?: {
    payerName?: string
    createdAt: string
    plan: PlanId
    amount: number
    status: 'pending' | 'approved' | 'failed' | 'canceled'
    channel?: string
    creative?: string
  }[] | null
  links?: (Counts & { focus: string; channel: string; creative: string; guideOpened?: number; guideStarted?: number; guideSubmitted?: number })[]
  reminders?: {
    requested: number
    confirmed?: number
    replies?: number
    sent: number
    active: number
    unsubscribed: number
    failed: number
    purchased: number
  }
}

class ConversionService extends APIBase {
  report() {
    return this.get<ApiResponse<ConversionReport>>('admin/conversion')
  }
}
export const conversionService = new ConversionService()
