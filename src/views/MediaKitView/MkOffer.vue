<script setup lang="ts">
import { INSTAGRAM_URL, TIKTOK_URL } from '@/config/site'
import { useOffer } from './useOfferForm'
import OfferFinal from './OfferFinal.vue'
import OfferForm from './OfferForm.vue'
import OfferPlan from './OfferPlan.vue'

// "Trabajemos juntos": cotizador por pasos con el panel de campaña al lado y, al enviar, la cotización final.
const { offerState, openSheet } = useOffer()
</script>

<template>
  <section id="colaborar" class="band offer">
    <p class="eyebrow mk-reveal">Trabajemos juntos</p>
    <h2 class="mk-reveal" tabindex="-1">Hagamos que tu marca venda más</h2>
    <p class="lead mk-reveal">Arma tu propuesta en 4 pasos y mira, con cifras reales de su Instagram, cuánta gente podría ver tu marca. Sin PDFs, sin esperar.</p>
    <OfferFinal v-if="offerState === 'done'" />

    <div v-else class="offer__wrap mk-reveal">
      <button type="button" class="offer__start" @click="openSheet">
        <span><strong>Arma tu campaña</strong> 4 pasos · mira en vivo cuánta gente verá tu marca</span>
        <span class="offer__start-cta">Empezar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
      </button>
      <OfferForm />

      <OfferPlan />
    </div>

    <a v-if="offerState !== 'done'" class="ghost offer__ig" href="https://ig.me/m/scarlettcordova9" target="_blank" rel="noopener">
      <i class="fa-brands fa-instagram" aria-hidden="true"></i> ¿Prefieres escribirle por Instagram?
    </a>

    <div class="offer__social">
      <a class="ghost" :href="INSTAGRAM_URL" target="_blank" rel="noopener">@scarlettcordova9</a>
      <a class="ghost" :href="TIKTOK_URL" target="_blank" rel="noopener"><i class="fa-brands fa-tiktok" aria-hidden="true"></i> TikTok</a>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/band';
@use './styles/buttons';
@use './styles/offer';
</style>
