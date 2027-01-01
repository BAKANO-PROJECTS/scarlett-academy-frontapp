<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import wallet, { type AcademyWallet, type CreditPack, type PendingPayment } from '@/services/walletService'

const account = ref<AcademyWallet>()
const payment = ref<PendingPayment>()
const qr = ref('')
const loading = ref(true)
const preparing = ref('')
const checking = ref(false)
const notice = ref('')
const error = ref('')
const heading = ref<HTMLElement>()
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })
const price = (cents: number) => currency.format(cents / 100)
const credits = (value: number) => value === 1 ? '1 crédito' : value + ' créditos'

const href = computed(() => {
  if (!payment.value) return ''
  try {
    const url = new URL(payment.value.url)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return ''
    const allowed = /(^|\.)(payphonetodoesposible\.com|payphone\.app)$/.test(url.hostname)
    return allowed || url.hostname === 'payp.page.link' ? url.href : ''
  } catch {
    return ''
  }
})

watch(href, async (url, _, onCleanup) => {
  qr.value = ''
  if (!url) return
  let current = true
  onCleanup(() => { current = false })
  try {
    const { default: QRCode } = await import('qrcode')
    const image = await QRCode.toDataURL(url, { width: 512, margin: 4 })
    if (current) qr.value = image
  } catch {
    // El botón de pago funciona aunque el dispositivo no pueda dibujar el QR.
  }
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    account.value = await wallet.read()
  } catch (e) {
    error.value = (e as { status?: number }).status === 403
      ? 'Verifica tu cuenta de correo para consultar el saldo y recargar créditos.'
      : 'No pudimos consultar tu saldo. Vuelve a intentarlo.'
  } finally {
    loading.value = false
  }
}

function show(item?: PendingPayment) {
  error.value = ''
  notice.value = ''
  payment.value = item
  nextTick(() => heading.value?.focus())
}

async function prepare(pack: CreditPack) {
  if (preparing.value || !account.value?.enabled) return
  preparing.value = pack.id
  notice.value = ''
  error.value = ''
  try {
    const pending = await wallet.create(pack.id)
    const list = account.value.pending.filter(item => item.id !== pending.id)
    account.value.pending = [pending, ...list]
    show(pending)
  } catch (e) {
    error.value = (e as { status?: number }).status === 429
      ? 'Revisa las recargas pendientes antes de generar otro enlace de pago.'
      : 'No pudimos preparar el pago. Actualiza la página para consultar tus recargas pendientes.'
  } finally {
    preparing.value = ''
  }
}

async function check() {
  if (checking.value || !payment.value || !account.value) return
  const item = payment.value
  checking.value = true
  notice.value = ''
  error.value = ''
  try {
    const result = await wallet.check(item.id)
    account.value.balance = result.balance
    if (result.approved) {
      account.value.pending = account.value.pending.filter(entry => entry.id !== item.id)
      show()
      notice.value = 'Pago confirmado. Tu saldo ya incluye la recarga de ' + credits(item.credits) + '.'
    } else {
      notice.value = 'PayPhone aún no confirma este pago. Si ya pagaste, espera unos minutos y vuelve a consultar.'
    }
  } catch {
    error.value = 'No pudimos verificar tu recarga. Consulta el estado de nuevo antes de volver a pagar.'
  } finally {
    checking.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="top-up">
    <div v-if="loading" class="stack" aria-busy="true" aria-label="Consultando saldo">
      <div class="skeleton hero" />
      <div v-for="n in 3" :key="n" class="skeleton" />
    </div>
    <template v-else-if="!account">
      <p role="alert">{{ error }}</p>
      <button class="primary" @click="load">Reintentar</button>
    </template>
    <p v-else-if="!account.enabled" class="panel">Las recargas de créditos aún no están disponibles.</p>
    <template v-else>
      <header ref="heading" class="hero" tabindex="-1">
        <p class="eyebrow">Saldo disponible</p>
        <h2>{{ credits(account.balance) }}</h2>
      </header>
      <div v-if="payment" class="panel stack">
        <button class="back" :disabled="checking" @click="show()">
          <i class="fa-solid fa-arrow-left" aria-hidden="true" />Volver a recargas
        </button>
        <h3>{{ credits(payment.credits) }} por {{ price(payment.cents) }}</h3>
        <div v-if="href" class="checkout">
          <div class="stack">
            <p>Abre PayPhone para completar el pago{{ qr ? ' o escanea el código QR desde otro dispositivo' : '' }}.</p>
            <a class="primary" :href="href" target="_blank" rel="noopener noreferrer">Pagar con PayPhone
              <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            </a>
          </div>
          <img v-if="qr" :src="qr" alt="Código QR para abrir este pago en PayPhone" />
        </div>
        <p v-else role="alert">El enlace de pago no está disponible. Puedes consultar el estado de la recarga.</p>
        <p>Si ya pagaste, verifica el estado antes de volver a pagar.</p>
        <button :disabled="checking" @click="check">{{ checking ? 'Verificando…' : 'Consultar estado' }}</button>
      </div>
      <p v-if="notice" role="status">{{ notice }}</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <template v-if="!payment">
        <section v-if="account.pending.length" class="panel stack">
          <h3>Recargas pendientes</h3>
          <div v-for="(item, index) in account.pending" :key="item.id" class="row">
            <p>{{ credits(item.credits) }} · {{ price(item.cents) }}</p>
            <button :aria-label="'Revisar recarga ' + (index + 1)" :disabled="!!preparing" @click="show(item)">Revisar</button>
          </div>
        </section>
        <section v-if="account.packs.length" class="stack">
          <h3>Elige una recarga</h3>
          <p>Usa tus créditos para desbloquear cursos en Lett’s by Scarlett Córdova.</p>
          <div v-for="pack in account.packs" :key="pack.id" class="panel row">
            <div>
              <strong>{{ credits(pack.credits) }}</strong>
              <p>{{ price(pack.cents) }}</p>
            </div>
            <button class="primary" :aria-label="'Elegir ' + credits(pack.credits)" :disabled="!!preparing" @click="prepare(pack)">
              {{ preparing === pack.id ? 'Preparando…' : 'Elegir' }}
            </button>
          </div>
        </section>
        <p v-else class="panel">Por ahora no hay paquetes de créditos disponibles.</p>
      </template>
    </template>
  </section>
</template>

<style lang="scss" scoped>
.top-up, .stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.top-up {
  max-width: 43rem;
  color: $lpb-cafe;
  padding-bottom: env(safe-area-inset-bottom);
  overflow-wrap: anywhere;
}
.hero, .panel, [role='status'], [role='alert'], .skeleton {
  border-radius: $r-md;
  background: $lpb-white;
  padding: clamp(1rem, 3vw, 1.5rem);
}
.hero {
  background: $lpb-cafe;
  color: $lpb-paper;
  scroll-margin-top: 5rem;
  &:focus { outline: none; }
  .eyebrow { color: $lpb-aqua; }
  h2 {
    font: 900 clamp(2rem, 8vw, 3.5rem)/1.1 'Montserrat', $font-sans;
    letter-spacing: -.04em;
    margin-top: .4rem;
  }
}
h3 { font-size: 1.25rem; line-height: 1.25; }
strong { font-size: 1.15rem; }
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .65rem;
}
.row + .row:not(.panel) {
  border-top: 1px solid $lpb-line;
  padding-top: 1rem;
}
button, a {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: .6rem;
  min-height: 46px;
  padding: .6rem 1.2rem;
  border: 1px solid $lpb-cafe;
  font-size: .94rem;
  font-weight: 700;
  border-radius: $r-pill;
  &.primary { color: $lpb-paper; background: $lpb-cafe; }
  &.back { align-self: flex-start; border: none; padding: .4rem 0; text-decoration: underline; }
  &:disabled { opacity: .65; cursor: default; }
  &:focus-visible { outline: 3px solid $lpb-cafe-medio; outline-offset: 3px; }
  @media (hover: hover) {
    &:hover:not(:disabled) { color: $lpb-cafe; background: $lpb-aqua; }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: background .2s $ease-soft, transform .2s $ease-soft;
    &:active:not(:disabled) { transform: scale(.98); }
  }
}
.checkout {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  img { width: min(100%, 13rem); aspect-ratio: 1; }
  @media (min-width: $bp-md) { flex-direction: row; }
}
[role='status'] { background: $lpb-celeste; }
[role='alert'] { background: $lpb-paper; border-left: 3px solid $lpb-cafe-medio; }
.skeleton {
  min-height: 90px;
  background: linear-gradient($lpb-line 0 0) 1rem center / 40% 2rem no-repeat, $lpb-white;
  &.hero { min-height: 112px; }
}
</style>
