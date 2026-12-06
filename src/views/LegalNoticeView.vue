<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'instant' })
})
</script>

<template>
  <main class="legal">
    <article class="legal__container container container--narrow">
      <header class="legal__header">
        <RouterLink to="/" class="legal__back">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13 8H3M8 3 3 8l5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          Volver al sitio
        </RouterLink>
        <h1>Aviso legal</h1>
        <p class="legal__updated">Última actualización: 6 de diciembre de 2026</p>
      </header>

      <section>
        <h2>1. Titular del sitio</h2>
        <p>
          scarlettcordova.com es el sitio oficial de Scarlett Córdova, persona natural con domicilio en Ecuador, entrenadora personal certificada y creadora de contenido. Contacto oficial: <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>.
        </p>
      </section>

      <section>
        <h2>2. Objeto del sitio</h2>
        <p>
          El sitio presenta el trabajo de Scarlett Córdova como coach de transformación corporal, vende sus asesorías online y productos digitales, y recibe propuestas de colaboración de marcas a través de su media kit. La compra de cada producto se rige por los términos y condiciones que se aceptan al pagar.
        </p>
      </section>

      <section>
        <h2>3. Propiedad intelectual</h2>
        <p>
          Todos los contenidos del sitio (textos, fotografías, videos, rutinas, planes, gráficos, logotipos y la marca Scarlett Córdova) son propiedad de Scarlett Córdova o se usan con autorización. Está prohibido copiarlos, reproducirlos, distribuirlos o modificarlos sin su permiso previo y por escrito.
        </p>
      </section>

      <section>
        <h2>4. Uso de imagen de alumnas y comunidad</h2>
        <p>
          Las fotos de progreso, fotos de antes y después, videos y testimonios de alumnas que aparecen en el sitio, en redes sociales y en anuncios se publican con la autorización que cada alumna da al aceptar los <RouterLink :to="{ name: 'terms' }">términos y condiciones</RouterLink> (punto 6). Ninguna publicación incluye su peso, sus medidas, sus datos de salud ni sus datos de contacto.
        </p>
      </section>

      <section>
        <h2>5. Protección de datos</h2>
        <p>
          Tratamos los datos personales conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador. Qué datos guardamos, para qué, quién los ve y cómo los protegemos se explica en la <RouterLink :to="{ name: 'privacy-policy' }">política de privacidad</RouterLink>.
        </p>
      </section>

      <section>
        <h2>6. Uso del sitio</h2>
        <p>
          Te comprometes a usar el sitio de forma lícita, sin dañarlo ni impedir su funcionamiento. No se permite el scraping masivo, la extracción automatizada de contenidos ni cualquier uso que vulnere derechos de terceros.
        </p>
      </section>

      <section>
        <h2>7. Salud y responsabilidad</h2>
        <p>
          El contenido del sitio y de las redes de Scarlett Córdova es informativo y no reemplaza la valoración de un médico, fisioterapeuta o nutricionista. Antes de empezar cualquier plan de ejercicio o alimentación consulta con tu médico.
        </p>
        <p>
          Hacemos esfuerzos razonables para que la información esté actualizada y sea exacta, pero no garantizamos la ausencia de errores ni la disponibilidad continua del sitio, y no respondemos por daños derivados de su uso.
        </p>
      </section>

      <section>
        <h2>8. Enlaces externos</h2>
        <p>
          El sitio enlaza a servicios de terceros como Instagram, TikTok, PayPhone o el calendario de agendamiento. No respondemos por el contenido ni por las políticas de esos sitios.
        </p>
      </section>

      <section>
        <h2>9. Ley aplicable y jurisdicción</h2>
        <p>
          Este aviso legal se rige por las leyes de la República del Ecuador. Cualquier controversia relacionada con el sitio se someterá a los jueces competentes del Ecuador.
        </p>
      </section>

      <section>
        <h2>10. Modificaciones</h2>
        <p>
          Podemos modificar este aviso legal en cualquier momento. La fecha de la última actualización aparece al inicio.
        </p>
      </section>

    </article>
  </main>
</template>

<style scoped lang="scss" src="@/styles/legal.scss"></style>
