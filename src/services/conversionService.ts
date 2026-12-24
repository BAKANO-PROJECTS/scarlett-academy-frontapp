import APIBase from './httpBase'
import type { ApiResponse } from './authService'

export const LABELS = {
  control: 'Elegir mi plan',
  clarity: 'Ver planes y precios',
  action: 'Comparar planes',
} as const
export type Variant = keyof typeof LABELS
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
  links?: (Counts & { focus: string; channel: string; creative: string })[]
  reminders?: {
    requested: number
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
