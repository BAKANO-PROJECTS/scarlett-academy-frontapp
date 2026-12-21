import APIBase from './httpBase'

export interface CreditPack {
  id: string
  credits: number
  cents: number
}

export interface PendingPayment extends CreditPack {
  url: string
}

export interface AcademyWallet {
  enabled: boolean
  balance: number
  packs: CreditPack[]
  pending: PendingPayment[]
}

class WalletService extends APIBase {
  async read() {
    return (await this.get<AcademyWallet>('academy/wallet')).data
  }

  async create(packId: string) {
    return (await this.post<PendingPayment>('academy/wallet/payphone', { packId })).data
  }

  async check(id: string) {
    return (await this.post<{ approved: boolean; balance: number }>(
      `academy/wallet/payphone/${encodeURIComponent(id)}/check`, {},
    )).data
  }
}

export default new WalletService()
