<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'

// Versión: debe coincidir con TERMS_VERSION en scarlett-academy-backapp/src/config/coaching.ts.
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
        <h1>Términos y condiciones</h1>
        <p class="legal__updated">Última actualización: 30 de noviembre de 2026</p>
      </header>

      <p>
        Estos términos regulan la compra y el uso de las asesorías online de Scarlett Córdova en scarlettcordova.com.
        Al marcar la casilla de aceptación y completar el pago aceptas todo lo que se indica en esta página.
        Si no estás de acuerdo con alguno de los puntos, no realices la compra.
      </p>

      <section>
        <h2>1. Aceptación</h2>
        <p>
          Aceptar estos términos y pagar equivale a la aceptación expresa e integral de todo su contenido, incluidas la
          cláusula de salud y lesiones (punto 5) y la autorización de uso de imagen (punto 6). No hace falta firmar nada adicional.
        </p>
        <p>
          Al pagar declaras que eres mayor de edad, que la información que entregas en el formulario de ingreso es verdadera
          y completa, y que leíste estos términos antes de comprar.
        </p>
      </section>

      <section>
        <h2>2. Qué incluye la asesoría</h2>
        <p>
          La asesoría es un servicio digital y personal. Antes de armar tu plan respondes un formulario de ingreso;
          con tus respuestas y una evaluación inicial, Scarlett y su equipo preparan tu plan de entrenamiento por fases.
          Los beneficios de cada plan (mensual, semestral o anual) son los que se muestran en la página de asesorías al momento de la compra.
        </p>
        <p>
          El acceso es personal e intransferible, dura el tiempo del plan comprado y se entrega al correo registrado.
          Los resultados dependen de cada persona: de su constancia, su alimentación, su descanso y su condición de partida.
          No se garantiza un resultado específico de peso, medidas o apariencia.
        </p>
      </section>

      <section>
        <h2>3. Precios y preventa</h2>
        <p>
          Los precios se muestran en dólares de Estados Unidos e incluyen todo lo que pagas. Durante la preventa algunos planes
          tienen un precio especial que vale solo hasta la fecha indicada en la página; después se aplican los precios normales.
          El precio que pagas es el que se muestra en el momento de completar el pago.
        </p>
      </section>

      <section>
        <h2>4. Pagos y devoluciones</h2>
        <p>
          Los pagos se procesan a través de PayPhone. Cada pago cubre el periodo del plan elegido; para continuar después
          de ese periodo debes realizar un nuevo pago. Por tratarse de un servicio digital personalizado que empieza a
          prepararse con tu formulario, no hay devoluciones ni reembolsos, ni totales ni parciales, una vez realizado el pago.
        </p>
      </section>

      <section>
        <h2>5. Salud, ejercicio y lesiones</h2>
        <p>
          Antes de empezar debes consultar con tu médico, sobre todo si tienes alguna condición de salud, lesión previa,
          embarazo o postparto, enfermedad cardíaca, presión alta o cualquier otra situación que pueda verse afectada por
          el ejercicio o por un cambio en la alimentación. Si marcas embarazo o postparto en el formulario, se te pedirá la
          autorización de tu médico antes de recibir tu plan.
        </p>
        <p>
          Es tu responsabilidad informar en el formulario cualquier lesión o condición, realizar cada ejercicio con la técnica
          indicada, elegir cargas adecuadas a tu nivel, calentar, respetar los descansos y detenerte ante cualquier dolor,
          mareo o molestia.
        </p>
        <p>
          Entrenas de forma voluntaria y bajo tu propio riesgo. Scarlett Córdova y su equipo no se hacen responsables por
          lesiones, daños o afecciones de salud derivados de la práctica de los ejercicios o del seguimiento del plan.
          El contenido de la asesoría no reemplaza la valoración ni el tratamiento de un médico, fisioterapeuta o nutricionista.
        </p>
      </section>

      <section>
        <h2>6. Uso de tu imagen y tus resultados</h2>
        <p>
          Al aceptar estos términos autorizas a Scarlett Córdova a usar, sin compensación adicional, las fotos de progreso,
          fotos de antes y después, videos, testimonios y mensajes que compartas durante la asesoría, en sus redes sociales,
          en su sitio web y en anuncios pagados, incluidas las plataformas de Meta (Instagram y Facebook).
        </p>
        <p>
          Tu nombre completo, tu correo y tu WhatsApp nunca se publican. Puedes pedir en cualquier momento que no se usen
          tus fotos en publicaciones o anuncios nuevos escribiendo a team@scarlettcordova.com; lo ya publicado antes de
          tu pedido puede mantenerse.
        </p>
      </section>

      <section>
        <h2>7. Tus datos</h2>
        <p>
          Las respuestas del formulario de ingreso, incluidas las de salud, se usan solo para preparar y ajustar tu plan y
          las ven únicamente Scarlett y su equipo. El tratamiento de tus datos se explica en la
          <RouterLink :to="{ name: 'privacy-policy' }">política de privacidad</RouterLink>.
        </p>
      </section>

      <section>
        <h2>8. Uso del contenido</h2>
        <p>
          Los planes, rutinas, videos y materiales que recibes son propiedad de Scarlett Córdova. No se pueden compartir,
          revender, grabar ni publicar. Compartir la cuenta o el contenido es motivo para retirar el acceso sin reembolso.
        </p>
      </section>

      <section>
        <h2>9. Contacto</h2>
        <p>Para cualquier duda sobre estos términos escríbenos a team@scarlettcordova.com.</p>
      </section>
    </article>
  </main>
</template>

<style lang="scss" scoped>
.legal {
  background: $lpb-paper;
  color: $lpb-black;
  padding-block: clamp(7rem, 12vh, 9rem) clamp(4rem, 8vw, 6rem);
  min-height: 100vh;
}

.legal__container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.legal__header {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.legal__back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: $lpb-green-dark;
  font-family: $font-mono;
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  width: max-content;
  transition: color .25s ease, gap .25s ease;

  &:hover {
    color: $lpb-black;
    gap: 0.8rem;
  }
}

h1 {
  font-family: $font-display;
  font-style: italic;
  font-weight: 400;
  font-size: clamp(2rem, 4.5vw, 3rem);
  letter-spacing: -0.015em;
  margin: 0.25rem 0 0;
  color: $lpb-black;
}

.legal__updated {
  color: $lpb-muted;
  font-family: $font-mono;
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  margin: 0;
}

section {
  border-top: 1px solid rgba($lpb-black, 0.12);
  padding-top: 1.25rem;
}

h2 {
  font-family: $font-display;
  font-style: italic;
  font-weight: 500;
  font-size: 1.2rem;
  margin: 0 0 0.75rem;
  color: $lpb-black;
}

p, li {
  color: $lpb-graphite;
  line-height: 1.65;
  font-size: 0.98rem;
}

strong {
  color: $lpb-black;
  font-weight: 600;
}

em {
  background: rgba($lpb-green, 0.12);
  padding: 0.1rem 0.45rem;
  border-radius: 0.25rem;
  font-style: normal;
  color: $lpb-green-deep;
  font-family: $font-mono;
  font-size: 0.85em;
}
</style>
