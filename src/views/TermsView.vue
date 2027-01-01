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
        <p class="legal__updated">Última actualización: 1 de enero de 2027</p>
      </header>

      <p>
        Estos términos regulan la compra y el uso de los productos y servicios de Scarlett Córdova en scarlettcordova.com: sus asesorías online, sus productos digitales y las colaboraciones con marcas. Al marcar la casilla de aceptación y completar el pago aceptas todo lo que se indica en esta página. Si no estás de acuerdo con alguno de los puntos, no realices la compra.
      </p>

      <section>
        <h2>1. Aceptación con el pago</h2>
        <p>
          Aceptar estos términos y pagar equivale a la aceptación expresa e integral de todo su contenido, incluidas la cláusula de salud y lesiones (punto 5) y la autorización de uso de imagen (punto 6). No hace falta firmar nada adicional: pagar es aceptar.
        </p>
        <p>
          Al pagar declaras que eres mayor de edad, que la información que entregas en el formulario de ingreso es verdadera y completa, y que leíste estos términos antes de comprar.
        </p>
      </section>

      <section>
        <h2>2. Qué incluye la asesoría</h2>
        <p>
          Lett’S es un servicio digital de entrenamiento personalizado. Con tus respuestas al formulario de ingreso y una evaluación inicial, Scarlett y su equipo preparan tu plan por fases. Entrenas con videos pregrabados. No hay clases en vivo. Todos los planes incluyen una guía nutricional. Reina y Reina VIP incluyen acceso a la comunidad privada en Telegram. Reina VIP incluye una videollamada grupal mensual con Scarlett y una individual cada dos meses. Los beneficios de cada plan (mensual, trimestral o anual) son los que se muestran en la página de asesorías al momento de la compra.
        </p>
        <p>
          El acceso es personal e intransferible, dura el tiempo del plan comprado y se entrega al correo registrado. Los resultados dependen de cada persona: de su constancia, su alimentación, su descanso y su condición de partida. No se garantiza un resultado específico de peso, medidas o apariencia.
        </p>
      </section>

      <section>
        <h2>3. Precios y preventa</h2>
        <p>
          Los precios se muestran en dólares de Estados Unidos e incluyen todo lo que pagas. La preventa de lanzamiento termina el 11 de enero de 2027 a las 23:59, hora de Ecuador continental. Pagas hoy el periodo completo. Si compras antes del 11 de enero, tus meses cuentan desde ese día. Si compras a partir del 11, cuentan desde la aprobación del pago. Desde el 12 de enero de 2027 las nuevas compras se realizan a precio normal. Las renovaciones mantienen el importe que aceptaste al comprar. El plan mensual de esta preventa incluye siete días extra sin costo al final del primer mes. Si compras antes del 11 de enero, tu primera renovación será el 18 de febrero de 2027. Si compras el 11, el mes y los siete días se cuentan desde la aprobación del pago. Las siguientes renovaciones son mensuales.
        </p>
      </section>

      <section>
        <h2>4. Pagos, renovación automática y devoluciones</h2>
        <p>
          Los pagos se procesan a través de PayPhone. Cada pago cubre el periodo del plan elegido: un mes (Mensual), tres meses (Trimestral) o doce meses (Anual VIP).
        </p>
        <p>
          <strong>Los planes se renuevan automáticamente.</strong> Antes de pagar ves el monto y la frecuencia de tu plan. Al pulsar «Quiero mejorar mi vida» o «Empezar mis 7 días gratis» autorizas los cobros con ese monto y frecuencia. Al confirmar el pago, PayPhone guarda tu tarjeta de forma segura (nosotros nunca vemos ni guardamos su número). El plan se renueva cada mes, cada 3 meses o cada año, según tu elección, hasta que canceles. Los planes semestrales contratados anteriormente se renuevan cada 6 meses. Solo se cobra la renovación de tu plan, nunca otros montos ni conceptos.
        </p>
        <p>
          Te escribimos al correo registrado antes de cada renovación (3 días antes en los planes Mensual y Trimestral y 7 días antes en el Anual VIP y en los planes semestrales contratados anteriormente) con el monto y la fecha del cobro, y te enviamos una confirmación después de cada cobro. Si tu banco no aprueba una renovación, no la reintentamos: te avisamos y decides si vuelves a pagar.
        </p>
        <p>
          Al elegir «Recibir correos de Scarlett» o «Armar mi rutina», solicitas la guía de pesas o tu rutina, los precios y las ofertas de Lett’s by Scarlett Córdova. Recibirás cuatro correos durante la primera semana, luego uno semanal y un aviso de cierre si hay preventa. El seguimiento se detiene al pagar con ese correo, responder o usar el enlace de baja. Tu compra y los mensajes sobre tu cuenta y tus pagos siguen vigentes.
        </p>
        <p>
          Al iniciar un pago, si queda pendiente, puedes recibir hasta tres recordatorios diarios durante 72 horas. Incluyen un enlace a tu plan y la opción de darte de baja. Se detienen cuando pagas, respondes o solicitas la baja.
        </p>
        <p>
          <strong>Puedes cancelar cuando quieras</strong>, desde tu cuenta en la sección Pagos o escribiendo a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>. Al cancelar borramos tu tarjeta guardada, no se hacen más cobros y conservas el acceso hasta el final del periodo que ya pagaste. Para que no se cobre una renovación, cancela antes de su fecha.
        </p>
        <p>
          Por tratarse de un servicio digital personalizado que empieza a prepararse con tu formulario, y de productos digitales con acceso inmediato, no hay devoluciones ni reembolsos de ningún tipo, ni totales ni parciales, una vez realizado un pago.
        </p>
      </section>

      <section>
        <h2>5. Salud, ejercicio y lesiones</h2>
        <p>
          Antes de empezar debes consultar con tu médico, sobre todo si tienes alguna condición de salud, lesión previa, embarazo o postparto, enfermedad cardíaca, presión alta o cualquier otra situación que pueda verse afectada por el ejercicio o por un cambio en la alimentación. Si marcas embarazo o postparto en el formulario, se te pedirá la autorización de tu médico antes de recibir tu plan.
        </p>
        <p>
          Cada ejercicio se explica con su técnica correcta. Es tu responsabilidad informar en el formulario cualquier lesión o condición, realizar cada ejercicio tal como se indica, elegir pesos y cargas adecuados a tu nivel, calentar, respetar los descansos y detenerte ante cualquier dolor, mareo o molestia.
        </p>
        <p>
          Cualquier lesión, dolor o problema de salud que se produzca durante la asesoría se entiende como consecuencia de haber realizado mal el ejercicio, de usar una carga inadecuada o de no seguir las indicaciones, y es responsabilidad exclusiva de quien entrena. Scarlett Córdova y su equipo no se hacen responsables por lesiones, daños o afecciones de salud derivados de la práctica de los ejercicios o del seguimiento del plan.
        </p>
        <p>
          Entrenas de forma voluntaria y bajo tu propio riesgo. El contenido de la asesoría es informativo y no reemplaza la valoración ni el tratamiento de un médico, fisioterapeuta o nutricionista que te atienda de forma presencial.
        </p>
      </section>

      <section>
        <h2>6. Uso de tu imagen y tus resultados</h2>
        <p>
          Autorizas a Scarlett Córdova a usar, a su criterio y sin pago ni compensación, las fotos de progreso, fotos de antes y después, videos, testimonios y mensajes que compartas durante la asesoría o en su comunidad, en sus redes sociales, en su sitio web, en testimonios y en anuncios pagados, incluidas las plataformas de Meta (Instagram y Facebook).
        </p>
        <p>
          Esta autorización también cubre las fotos, videos y testimonios que compartiste antes de la publicación de este punto.
        </p>
        <p>
          Tu nombre completo, tu correo, tu WhatsApp, tu peso, tus medidas y tus respuestas de salud nunca se publican. Puedes pedir en cualquier momento que no se usen tus fotos en publicaciones o anuncios nuevos escribiendo a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>; lo ya publicado antes de tu pedido puede mantenerse.
        </p>
      </section>

      <section>
        <h2>7. Tus datos</h2>
        <p>
          Las respuestas del formulario de ingreso, incluidas las de salud, se usan solo para preparar y ajustar tu plan y las ven únicamente Scarlett y su equipo. Cómo guardamos y protegemos tus datos se explica en la <RouterLink :to="{ name: 'privacy-policy' }">política de privacidad</RouterLink>.
        </p>
      </section>

      <section>
        <h2>8. Uso del contenido</h2>
        <p>
          Los planes, rutinas, videos y materiales que recibes son propiedad de Scarlett Córdova. No se pueden compartir, revender, grabar ni publicar. Compartir la cuenta o el contenido es motivo para retirar el acceso sin reembolso.
        </p>
      </section>

      <section>
        <h2>9. Colaboraciones con marcas</h2>
        <p>
          Las cotizaciones que una marca arma en el media kit de scarlettcordova.com usan las tarifas vigentes y son una referencia: la propuesta final se confirma por escrito con el equipo de Scarlett. Cada cotización vale hasta la fecha que indica. Las reproducciones y el alcance que se muestran son estimaciones con datos reales de sus redes, no una garantía de resultados.
        </p>
        <p>
          Scarlett aparta tiempo para cada propuesta, por eso prioriza a las marcas que confirman dentro del plazo de validez. Las condiciones de pago, entregables y fechas de cada campaña se acuerdan por escrito antes de empezar. Scarlett puede declinar colaboraciones que choquen con sus acuerdos de exclusividad o con sus valores.
        </p>
      </section>

      <section>
        <h2>10. Cambios y contacto</h2>
        <p>
          Si cambiamos estos términos, la fecha de arriba se actualiza y la nueva versión aplica a las compras que se hagan desde entonces. Para cualquier duda sobre estos términos escríbenos a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>.
        </p>
      </section>

    </article>
  </main>
</template>

<style scoped lang="scss" src="@/styles/legal.scss"></style>
