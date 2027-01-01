<script setup lang="ts">
/** Paso 0 del formulario: datos básicos, país y WhatsApp. */
import { computed, ref } from 'vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import { COUNTRIES, countryOptions, cityOptions, countryByCode, e164, nationalNumber, emailSuggestion } from '@/config/countries'
import { useCoachingIntake } from '../useCoachingIntake'

const {
  paidFlow, basics, website, countryCode, country, phoneRaw, phoneTouched, otherCountry, emailHint, setHeading, onStepSubmit,
} = useCoachingIntake()

const QUICK_COUNTRIES = ['EC', 'CO', 'PE', 'MX', 'US', 'ES'].map(countryByCode)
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
const cities = computed(() => cityOptions(country.value))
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

function onEmailBlur() {
  if (paidFlow) return
  basics.email = basics.email.trim().toLowerCase()
  emailHint.value = emailSuggestion(basics.email)
}
function useEmailHint() {
  if (emailHint.value) basics.email = emailHint.value
  emailHint.value = null
}

/** Valida el teléfono y normaliza el correo antes del envío común del paso. */
function onSubmit(event: Event) {
  phoneTouched.value = true
  phoneInput.value?.setCustomValidity(phoneE164.value ? '' : phonePreview.value)
  if (phoneE164.value) basics.whatsapp = phoneE164.value
  basics.email = basics.email.trim().toLowerCase()
  basics.city = basics.city.trim()
  onStepSubmit(event)
}
</script>

<template>
  <form class="intake__form" novalidate @submit.prevent="onSubmit">
    <h2 id="intake-title" :ref="setHeading" tabindex="-1">{{ paidFlow ? '¡Hola, ' + basics.name.split(' ')[0] + '!' : 'Tus datos' }}</h2>
    <p v-if="paidFlow">Vamos a armar tu rutina. Empecemos con tus datos para seguir tu progreso.</p>
    <div class="hp" aria-hidden="true">
      <label for="website">No llenar</label>
      <input id="website" v-model="website" name="website" tabindex="-1" autocomplete="off" />
    </div>
    <div class="grid">
    <div v-if="!paidFlow" class="field">
      <label for="f-name">Nombre completo</label>
      <input id="f-name" :readonly="paidFlow" v-model.trim="basics.name" name="name" autocomplete="name" required maxlength="120" enterkeyhint="next" />
    </div>
    <div v-if="!paidFlow" class="field">
      <label for="f-email">Correo</label>
      <input id="f-email" :readonly="paidFlow" v-model.trim="basics.email" name="email" type="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" required enterkeyhint="next" aria-describedby="f-email-hint" @blur="onEmailBlur" @input="emailHint = null" />
      <p v-if="emailHint" class="email-hint letts-change" role="status">¿Quisiste decir <strong>{{ emailHint }}</strong>? <button type="button" @click="useEmailHint">Usar este</button></p>
      <small id="f-email-hint">{{ paidFlow ? 'Este es el correo de tu compra.' : 'Aquí te llega tu acceso.' }}</small>
    </div>
    <div class="field-row span-2">
      <div class="field">
        <label for="f-age">Edad</label>
        <input id="f-age" v-model.number="basics.age" name="age" type="text" inputmode="numeric" pattern="1[4-9]|[2-9]\d" placeholder="28" title="Entre 14 y 99 años" required enterkeyhint="next" />
      </div>
      <div class="field">
        <label for="f-height">Estatura (cm)</label>
        <input id="f-height" v-model.number="basics.heightCm" name="height" type="text" inputmode="numeric" pattern="1[2-9]\d|2[0-2]\d|230" placeholder="165" title="Entre 120 y 230 cm" required enterkeyhint="next" />
      </div>
      <div class="field">
        <label for="f-weight">Peso (kg)</label>
        <input id="f-weight" v-model="basics.weightKg" name="weight" type="text" inputmode="decimal" pattern="([3-9]\d|1\d\d|2[0-4]\d)([.,]\d)?|250([.,]0)?" placeholder="62,5" title="Entre 30 y 250 kg" required enterkeyhint="next" />
      </div>
    </div>
    <div class="field span-2">
        <label for="f-country">{{ paidFlow ? 'País de tu WhatsApp' : 'País' }}</label>
        <div v-if="!paidFlow" class="flags" role="group" aria-label="Países más elegidos">
          <button v-for="c in QUICK_COUNTRIES" :key="c.code" type="button" class="flags__btn" :class="{ 'is-on': countryCode === c.code && !otherCountry }" :aria-pressed="countryCode === c.code && !otherCountry" @click="countryCode = c.code; otherCountry = false">
            <span class="flags__flag" aria-hidden="true">{{ c.flag }}</span><span>{{ c.name }}</span>
          </button>
          <button type="button" class="flags__btn" :class="{ 'is-on': showCountrySelect }" :aria-pressed="showCountrySelect" @click="otherCountry = true">
            <span class="flags__flag" aria-hidden="true">🌎</span><span>{{ showCountrySelect && !isQuickCountry ? country.name : 'Otro país' }}</span>
          </button>
        </div>
        <AppSelect v-if="paidFlow || showCountrySelect" id="f-country" :model-value="countryCode" :options="countryOptions"
          @update:model-value="countryCode = String($event)" />
    </div>
    <div v-if="!paidFlow" class="field">
        <label for="f-city">Ciudad</label>
        <AppSelect id="f-city" :model-value="basics.city" :options="cities" editable required :maxlength="120"
          autocomplete="address-level2" placeholder="Escribe tu ciudad" @update:model-value="basics.city = String($event)" />
        <small id="f-city-hint">¿No está tu ciudad? Escríbela igual.</small>
    </div>
    <div class="field" :class="{ 'span-2': paidFlow }">
      <label for="f-whatsapp">WhatsApp <span class="field__note">· solo para avisos de tu plan</span></label>
      <div class="phone">
        <span :key="countryCode" class="phone__code letts-change" aria-hidden="true">{{ country.flag }} +{{ country.dial }}</span>
        <input id="f-whatsapp" ref="phoneInput" v-model="phoneRaw" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" required enterkeyhint="next" :aria-invalid="phoneTouched && !!phoneRaw && !phoneE164" aria-describedby="f-whatsapp-hint" @input="onPhoneInput" @blur="phoneTouched = true" />
      </div>
      <small id="f-whatsapp-hint" :class="{ 'is-ok': phoneE164, 'is-bad': phoneTouched && phoneRaw && !phoneE164 }" aria-live="polite">{{ phonePreview }}</small>
    </div>
    </div>
    <div class="intake__actions">
      <button type="submit" class="solid-link">Continuar <span aria-hidden="true">→</span></button>
    </div>
  </form>
</template>

<style scoped lang="scss">
@use '../styles/form';
@use '../styles/fields';
@use '../styles/country';
:deep(#f-country) { min-height: 54px; }
</style>
