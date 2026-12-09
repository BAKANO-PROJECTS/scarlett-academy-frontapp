<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { c, off, usd, usd2 } from './content'
import { MONTHS, RATES, STEP1, STEP3, STEPS } from './offerConfig'
import { useOffer } from './useOfferForm'

// Formulario por pasos: objetivo, paquete, fechas y contacto. En celular se abre como hoja a pantalla completa.
const offer = useOffer()
const {
  sheet, closeSheet, sendOffer, syncInvalid, onFormInput, shown, totalOff, step, minTotal, perView, pick, choose,
  qty, priceOf, bump, months, level, totalPieces, nextDeal, pkgError, precal, offerState, offerError, back, next,
} = offer
// El formulario lo leen la precalificación, el borrador y la validación de cada paso
const setForm = (el: unknown) => { offer.formEl.value = (el as HTMLFormElement | null) ?? undefined }
</script>

<template>
  <form :ref="setForm" class="offer__form" :class="{ 'is-sheet': sheet }" :role="sheet ? 'dialog' : undefined" :aria-modal="sheet ? 'true' : undefined" :aria-label="sheet ? 'Arma tu campaña con Scarlett' : undefined" @keydown.esc="sheet && closeSheet()" @submit.prevent="sendOffer" @blur.capture="syncInvalid" @input="onFormInput" @invalid.capture="syncInvalid">
    <div v-if="sheet" class="sheet-top">
      <div class="sheet-top__row">
        <p class="eyebrow">Tu campaña con Scarlett</p>
        <button type="button" class="sheet-top__close" aria-label="Cerrar" @click="closeSheet"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </div>
      <p class="sheet-top__nums" aria-live="polite">
        <span><strong>{{ c(Math.round(shown.views)) }}</strong>reproducciones</span>
        <span><strong>{{ c(Math.round(shown.reach)) }}</strong>personas</span>
        <span v-if="totalOff > 0.001" class="sheet-top__off">−{{ off(totalOff) }}</span>
      </p>
      <p v-if="step >= 1 && minTotal" class="sheet-top__range">Inversión desde <strong>{{ usd(minTotal) }}</strong><template v-if="perView"> · ~{{ usd2(perView) }} por reproducción</template></p>
    </div>
    <ol class="steps" aria-label="Pasos">
      <li v-for="(name, i) in STEPS" :key="name" :class="{ 'is-on': i === step, 'is-done': i < step }" :aria-current="i === step ? 'step' : undefined">
        <span>{{ i + 1 }}</span>{{ name }}
      </li>
    </ol>
    <div class="steps__bar" aria-hidden="true"><span :style="{ inlineSize: `${((step + 1) / STEPS.length) * 100}%` }"></span></div>

    <template v-for="(group, gi) in [STEP1]" :key="gi">
      <div v-show="step === gi" :data-step="gi" class="step">
        <fieldset v-for="(c, name) in group" :key="name" class="tiles">
          <legend>{{ c.label }}</legend>
          <label v-for="[value, text, hint, icon] in c.options" :key="value" class="tile">
            <input v-model="pick[name]" type="radio" :name="name" :value="value" required @change="choose(name)" />
            <span class="tile__box">
              <i :class="['fa-solid', icon]" aria-hidden="true"></i>
              <strong>{{ text }}</strong>
              <small>{{ hint }}</small>
            </span>
          </label>
        </fieldset>
      </div>
    </template>

    <div v-show="step === 1" data-step="1" class="step">
      <fieldset class="builder">
        <legend>Arma tu paquete</legend>
        <p class="builder__hint">Sube o baja las piezas y mira al instante tu alcance y tu descuento.</p>
        <ul class="builder__list">
          <li v-for="r in RATES" :key="r.key" :class="{ 'is-on': qty[r.key] > 0 }">
            <i :class="r.icon" aria-hidden="true"></i>
            <span class="builder__name"><strong>{{ r.label }}</strong><small>{{ r.where }} · desde {{ usd(priceOf(r.key)) }}</small></span>
            <span class="stepper" role="group" :aria-label="`${r.label} en ${r.where}`">
              <button type="button" :disabled="!qty[r.key]" :aria-label="`Quitar un ${r.label.toLowerCase()}`" @click="bump(r.key, -1)"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
              <output :key="qty[r.key]" aria-live="polite">{{ qty[r.key] }}</output>
              <button type="button" :disabled="qty[r.key] >= 20" :aria-label="`Agregar un ${r.label.toLowerCase()}`" @click="bump(r.key, 1)"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
            </span>
          </li>
        </ul>
      </fieldset>

      <fieldset class="chips">
        <legend>¿Por cuánto tiempo? <span class="opt">(las piezas se repiten cada mes)</span></legend>
        <label v-for="[m, text] in MONTHS" :key="m" class="chip">
          <input v-model="months" type="radio" name="meses" :value="m" />
          <span>{{ text }}</span>
        </label>
      </fieldset>

      <div class="level" :class="`level--${level.current.name.toLowerCase()}`">
        <i :class="['fa-solid', level.current.icon]" aria-hidden="true"></i>
        <div>
          <p>Nivel <strong>{{ level.current.name }}</strong> · {{ totalPieces }} {{ totalPieces === 1 ? 'pieza' : 'piezas' }}</p>
          <div class="level__bar" aria-hidden="true"><span :style="{ inlineSize: `${level.progress * 100}%` }"></span></div>
          <small v-if="level.next">Te {{ level.missing === 1 ? 'falta 1 pieza' : `faltan ${level.missing} piezas` }} para nivel {{ level.next.name }}</small>
          <small v-else>Nivel máximo: presencia constante con su comunidad</small>
          <p v-if="totalOff > 0.001" class="level__off"><i class="fa-solid fa-tag" aria-hidden="true"></i> Tu paquete ya tiene <strong>{{ off(totalOff) }} de descuento</strong></p>
          <small v-if="nextDeal" class="level__deal">{{ nextDeal }}</small>
        </div>
      </div>
      <p v-if="pkgError" class="offer__error" role="alert">{{ pkgError }}</p>
    </div>

    <div v-show="step === 2" data-step="2" class="step">
      <fieldset v-for="(c, name) in STEP3" :key="name" class="chips">
        <legend>{{ c.label }}</legend>
        <label v-for="[value, text] in c.options" :key="value" class="chip">
          <input v-model="pick[name]" type="radio" :name="name" :value="value" required />
          <span>{{ text }}</span>
        </label>
      </fieldset>
    </div>

    <div v-show="step === 3" data-step="3" class="step">
      <div class="offer__grid">
        <div class="field">
          <label for="of-marca">Marca</label>
          <input id="of-marca" name="marca" required maxlength="120" autocomplete="organization" />
          <p class="field__err"><span role="img" aria-label="Error">!</span> Escribe el nombre de la marca.</p>
        </div>
        <div class="field">
          <label for="of-sitio">Web o Instagram de la marca <span class="opt">(opcional)</span></label>
          <input id="of-sitio" name="sitio" maxlength="200" placeholder="@tumarca o tumarca.com" />
        </div>
        <div class="field">
          <label for="of-nombre">Tu nombre</label>
          <input id="of-nombre" name="nombre" required maxlength="120" autocomplete="name" />
          <p class="field__err"><span role="img" aria-label="Error">!</span> Escribe tu nombre.</p>
        </div>
        <div class="field">
          <label for="of-cargo">Tu cargo <span class="opt">(opcional)</span></label>
          <input id="of-cargo" name="cargo" maxlength="120" autocomplete="organization-title" />
        </div>
        <div class="field">
          <label for="of-correo">Correo de trabajo</label>
          <input id="of-correo" name="correo" type="email" required maxlength="160" autocomplete="email" />
          <p class="field__err"><span role="img" aria-label="Error">!</span> Escribe un correo como nombre@tumarca.com.</p>
        </div>
        <div class="field">
          <label for="of-wa">WhatsApp <span class="opt">(opcional)</span></label>
          <input id="of-wa" name="whatsapp" type="tel" maxlength="30" autocomplete="tel" />
        </div>
      </div>
      <div class="field">
        <label for="of-msg">¿Algo más que debamos saber? <span class="opt">(opcional)</span></label>
        <textarea id="of-msg" name="mensaje" rows="3" maxlength="1400" placeholder="Producto, fechas, ideas que ya tengas…"></textarea>
      </div>
      <div class="offer__trap" aria-hidden="true">
        <label for="of-web">No llenes este campo</label>
        <input id="of-web" name="empresa_web" tabindex="-1" autocomplete="off" />
      </div>
    </div>

    <p v-if="step === STEPS.length - 1" class="offer__commit"><i class="fa-solid fa-handshake" aria-hidden="true"></i> Scarlett trabaja con pocas marcas a la vez y aparta tiempo para cada cotización. Pídela cuando tu marca esté lista para avanzar: priorizamos a quienes confirman dentro del plazo.</p>
    <div v-if="step === STEPS.length - 1" aria-live="polite">
    <Transition name="case" mode="out-in">
      <p v-if="precal?.agendar" key="ok2" class="qual qual--ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Tu propuesta califica para agendar directo con Scarlett</p>
      <ul v-else-if="precal?.pistas.length" key="tips2" class="qual qual--tip">
        <li v-for="t in precal.pistas.slice(0, 1)" :key="t"><i class="fa-solid fa-calendar-plus" aria-hidden="true"></i> {{ t }}</li>
      </ul>
    </Transition>
    </div>
    <p v-if="step === STEPS.length - 1" class="offer__legal">
      Guardamos lo que vas escribiendo para poder contactarte aunque no termines. Al enviar aceptas que el equipo de Scarlett use estos datos para responder tu propuesta, según la
      <RouterLink :to="{ name: 'privacy-policy' }" target="_blank">política de privacidad</RouterLink> y los
      <RouterLink :to="{ name: 'terms' }" target="_blank">términos</RouterLink>.
    </p>
    <p v-if="offerState === 'error'" class="offer__error" role="alert">{{ offerError }}</p>

    <div class="offer__nav">
      <button v-if="step > 0" type="button" class="ghost" @click="back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Atrás</button>
      <button v-if="step < STEPS.length - 1" type="button" class="pill" @click="next">Siguiente <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
      <button v-else class="pill" type="submit" :disabled="offerState === 'sending'">
        {{ offerState === 'sending' ? 'Preparando tu cotización…' : 'Ver mi cotización' }} <i class="fa-solid fa-file-invoice-dollar" aria-hidden="true"></i>
      </button>
    </div>

  </form>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/buttons';
@use './styles/form';
@use './styles/form-controls';
@use './styles/qual';
</style>
