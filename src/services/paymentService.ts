import type { PaidWelcome } from '@/config/coaching'
import APIBase from './httpBase'
import { confirmationMeasurement } from './academyMeta'
import type { ApiResponse } from './authService'

export interface PreparePaymentResponse {
  paymentId: string
  payWithCard: string
  clientTransactionId: string
}

export interface PaymentBoxConfig {
  metaCheckoutId?: string
  token: string
  storeId: string
  /** Monto total en centavos, tal como lo espera el SDK de Payphone. */
  amount: number
  amountWithoutTax: number
  amountWithTax: number
  tax: number
  service: number
  tip: number
  currency: string
  clientTransactionId: string
  reference: string
  responseUrl: string
  lang: string
  timeZone: number
  email: string
  /** Monto en dólares para mostrar en la UI. */
  displayAmount: number
  /** true si se aplicó el precio de preventa. */
  isPresale: boolean
  accessMonths: number
  bonusDays?: number
  environment: 'test' | 'prod'
}

export interface ConfirmPaymentResponse {
  welcome?: PaidWelcome | null
  bonusDays?: number
  status: string
  transactionId?: number
  isNewUser?: boolean
  plainPassword?: string
  needsIntake?: boolean
  trialReversed?: boolean
  renewalActive?: boolean
  emailSent?: boolean
  email?: string
}

class PaymentService extends APIBase {
  /**
   * Redirección a la pasarela de Payphone.
   * El precio y las credenciales las decide el backend según el Origin.
   */
  async prepare(payload: { email: string; name: string; lastName: string }) {
    return this.post<ApiResponse<PreparePaymentResponse>>('payments/prepare', payload)
  }

  /** Config para el Payment Box embebido de Payphone. */
  async prepareBox(payload: { email: string; name: string; lastName: string }) {
    return this.post<ApiResponse<PaymentBoxConfig>>('payments/prepare-box', payload)
  }

  /** `ctoken` llega en la URL de respuesta cuando Payphone tokeniza la tarjeta. */
  async confirmPayment(id: string, clientTransactionId: string, ctoken?: string) {
    return this.post<ApiResponse<ConfirmPaymentResponse>>('payments/confirm', {
      id, clientTransactionId, ...(ctoken ? { ctoken } : {}),
      ...(/^(prod|test)-vip-/.test(clientTransactionId) ? confirmationMeasurement() : {}),
    })
  }

  async resendWelcome(clientTransactionId: string) {
    return this.post<ApiResponse<{ email: string }>>('payments/resend-welcome-public', { clientTransactionId })
  }

  async history() {
    return this.get<ApiResponse<{ history: Array<{
      id: string
      type: 'manual' | 'payphone'
      plan: 'reto' | 'monthly' | 'quarterly' | 'semester' | 'annual'
      amount: number
      currency: 'USD'
      status: string
      receiptImage?: string
      notes?: string
      payphoneTransactionId?: number | null
      clientTransactionId?: string
      createdAt: string
    }> }>>('payments/history')
  }

  async cancelPending() {
    return this.post<ApiResponse<{ canceled: number }>>('payments/cancel-pending', {})
  }

  /** Renovación automática vigente (null si no tiene). */
  async subscription() {
    return this.get<ApiResponse<Renewal | null>>('payments/subscription')
  }

  async cancelSubscription() {
    return this.post<ApiResponse<{ email: string; subscriptionStatus: string }>>('payments/cancel-subscription', {})
  }
}

export interface Renewal {
  plan: string
  amount: number
  intervalMonths: number
  status: 'active' | 'past_due'
  nextChargeAt: string
  card: string
  /** En prueba gratis: el día que termina, que es el del primer cobro. */
  trialEndsAt?: string | null
}

export const paymentService = new PaymentService()
export default PaymentService
