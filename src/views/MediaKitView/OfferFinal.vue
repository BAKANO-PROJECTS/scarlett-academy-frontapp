<script setup lang="ts">
import { c, off, usd, usd2 } from './content'
import { useOffer } from './useOfferForm'

// Cotización final: detalle, cifras estimadas y, si califica, el calendario para agendar con Scarlett.
const {
  finalQuote, sentBrand, sentEmail, labelOf, months, finalValid, printQuote, target, perView, booked, canBook, bookSrc, bookH,
} = useOffer()
</script>

<template>
  <article class="final" role="status" aria-labelledby="final-title">
    <header class="final__head">
      <div>
        <p class="eyebrow">Cotización {{ finalQuote.numero || '' }} · {{ sentBrand }}</p>
        <h3 id="final-title">Tu campaña con Scarlett Córdova</h3>
        <p class="final__meta">{{ labelOf('objetivo') }} · {{ months }} {{ months === 1 ? 'mes' : 'meses' }} · Válida hasta el {{ finalValid }}</p>
      </div>
      <button type="button" class="pill final__dl" @click="printQuote"><i class="fa-solid fa-download" aria-hidden="true"></i> Descargar PDF</button>
    </header>

    <table class="final__table">
      <caption class="sr-only">Detalle de la cotización</caption>
      <thead><tr><th scope="col">Pieza</th><th scope="col">Cantidad</th></tr></thead>
      <tbody>
        <tr v-for="l in finalQuote.lineas" :key="l.clave">
          <th scope="row">{{ l.nombre }} en {{ l.red }}</th>
          <td>{{ l.cantidad }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr v-for="d in finalQuote.descuentos" :key="d.clave" class="final__off">
          <th scope="row">{{ d.titulo }}<small>{{ d.porque }}</small></th>
          <td>−{{ off(d.pct) }}</td>
        </tr>
        <tr v-if="finalQuote.total" class="final__total"><th scope="row">Inversión desde</th><td>{{ usd(finalQuote.total) }}</td></tr>
      </tfoot>
    </table>
    <p class="final__exact"><i class="fa-solid fa-lock" aria-hidden="true"></i> Es la inversión mínima de tu paquete; el detalle final lo cerramos en la reunión con Scarlett.</p>

    <ul class="final__facts">
      <li v-if="target.views"><strong>~{{ c(target.views) }}</strong> reproducciones estimadas{{ target.igViews && target.ttViews ? ` (~${c(target.igViews)} en Instagram y ~${c(target.ttViews)} en TikTok)` : target.ttViews ? ' en TikTok' : ' en Instagram' }}</li>
      <li v-if="perView"><strong>~{{ usd2(perView) }}</strong> por reproducción, en un contenido que su comunidad pide, guarda y comparte</li>
      <li><strong>48 h</strong> para que el equipo de Scarlett te escriba a {{ sentEmail }}</li>
    </ul>
    <p v-if="booked" class="booked" role="status"><i class="fa-solid fa-calendar-check" aria-hidden="true"></i> <span><strong>¡Listo! Tu reunión con Scarlett quedó agendada.</strong> Te llega la confirmación a {{ sentEmail }}. Su equipo ya tiene tu propuesta para preparar la llamada.</span></p>
    <section v-else-if="canBook" class="book" aria-labelledby="book-title">
      <p class="eyebrow">Siguiente paso</p>
      <h4 id="book-title">Tu propuesta califica: agenda tu llamada con Scarlett</h4>
      <p class="book__lead">Elige el día y la hora; tus datos ya están puestos. En la videollamada cerramos fechas y detalles.</p>
      <!-- Sin form_embed.js: ese script oculta el iframe hasta que el widget le avisa, y a veces nunca lo muestra -->
      <iframe :src="bookSrc" title="Calendario para agendar con Scarlett Córdova" allow="payment" :style="bookH ? { blockSize: `${bookH}px` } : undefined"></iframe>
    </section>
    <p v-else class="final__next"><i class="fa-solid fa-envelope-open-text" aria-hidden="true"></i> El equipo de Scarlett revisa tu propuesta y te escribe en 48 horas con los siguientes pasos.</p>

    <p class="final__commit"><i class="fa-solid fa-calendar-check" aria-hidden="true"></i> Esta propuesta aparta tiempo en la agenda de Scarlett hasta el {{ finalValid }}. Si tu marca confirma en ese plazo, la mantenemos tal cual; después, priorizamos a las marcas que ya confirmaron.</p>
    <p class="final__print">Scarlett Córdova · @scarlettcordova9 · scarlettcordova.com/media-kit</p>
    <p class="final__note">Valores en USD, sin impuestos y sujetos a disponibilidad de fechas; el detalle final se confirma en la reunión. Reproducciones estimadas con la mediana real de sus reels para marcas y, en TikTok e historias, con el piso de sus promedios (50 y 30 mil vistas); no es una garantía de resultados.</p>
  </article>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/buttons';
@use './styles/final';
</style>
