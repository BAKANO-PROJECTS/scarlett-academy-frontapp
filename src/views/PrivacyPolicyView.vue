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
        <h1>Política de privacidad</h1>
        <p class="legal__updated">Última actualización del 21 de diciembre de 2026</p>
      </header>

      <p>
        Esta política explica qué datos tuyos guarda Scarlett Córdova en scarlettcordova.com, para qué los usamos, quién puede verlos y cómo los protegemos. Se rige por la Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP). Vigente desde el 6 de diciembre de 2026.
      </p>

      <section>
        <h2>1. Para todas, también para quienes ya estaban</h2>
        <p>
          Esta política y todas sus protecciones aplican a todas las personas que usan el sitio, incluidas las alumnas que se inscribieron antes de su publicación. No importa cuándo compraste: tienes los mismos derechos y las mismas medidas de seguridad, con efecto sobre todos los datos que guardamos.
        </p>
      </section>

      <section>
        <h2>2. Quién es responsable de tus datos</h2>
        <p>
          La responsable del tratamiento es Scarlett Córdova, persona natural con domicilio en Ecuador. Para cualquier tema de privacidad escríbenos a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>.
        </p>
      </section>

      <section>
        <h2>3. Qué datos guardamos</h2>
        <p>
          Datos de compra: tu nombre, correo, teléfono, país, el plan o producto que compraste, el monto y el código de autorización del pago. Los datos de tu tarjeta nunca pasan por nosotros: los procesa y guarda PayPhone.
        </p>
        <p>
          Al armar tu primera rutina guardamos tu nombre, correo, lugar de entrenamiento, objetivo, experiencia y si completaste la primera serie. Usamos estos datos para preparar la sesión y permitirte retomarla durante 30 días. Si compras un plan, incorporamos tus respuestas a tu perfil. Guardamos un identificador en la pestaña para que puedas volver a tu rutina.
        </p>
        <p>
          Si pides la guía por correo, guardamos tu correo, el plan y el tema que elegiste, cuándo lo solicitaste y el registro de confirmaciones, envíos, respuestas y bajas.
        </p>
        <p>
          Datos de tu cuenta: tu correo y tu contraseña, guardada cifrada; nadie puede leerla, ni siquiera nosotros.
        </p>
        <p>
          Datos de tu asesoría: las respuestas del formulario de ingreso (incluidas las de salud, lesiones, embarazo o postparto), tu peso, tus registros de entrenamiento y las fotos, videos y mensajes que compartas con Scarlett y su equipo.
        </p>
        <p>
          Las respuestas de salud, el peso, las medidas y las fotos de progreso son datos sensibles. Solo los guardamos con tu consentimiento expreso, que das al aceptar los términos y esta política.
        </p>
        <p>
          Datos de marcas: si escribes desde el media kit para una colaboración, guardamos el nombre de la marca, tu nombre, cargo, correo, WhatsApp, lo que nos cuentas y la cotización que armaste.
        </p>
        <p>
          Datos técnicos: dirección IP, navegador, dispositivo y de dónde llegaste al sitio.
        </p>
      </section>

      <section>
        <h2>4. Para qué los usamos</h2>
        <p>
          Para darte acceso a tu asesoría y a tus productos, preparar y ajustar tu plan, hacer el seguimiento de tu progreso, cobrar las renovaciones que aceptaste, responderte y enviarte avisos sobre tus compras.
        </p>
        <p>
          Al elegir «Recibir correos de Scarlett» o «Armar mi rutina», autorizas a Scarlett a enviarte la guía de pesas o tu rutina, precios y ofertas por correo. Recibirás cuatro mensajes la primera semana, luego uno semanal y un aviso de cierre si hay preventa. Usamos el estado de pago asociado a tu correo para ayudarte a retomar tu inscripción. Los avisos se detienen al pagar con ese correo, responder o usar el enlace de baja. Las solicitudes anteriores conservan la frecuencia que aceptaste.
        </p>
        <p>
          Al iniciar un pago, si queda pendiente, puedes recibir hasta tres recordatorios diarios durante 72 horas. Incluyen un enlace a tu plan y la opción de darte de baja. Se detienen cuando pagas, respondes o solicitas la baja.
        </p>
        <p>
          Tus fotos de progreso, fotos de antes y después, videos y testimonios se usan para tu seguimiento y, con tu autorización expresa, en publicidad, anuncios, testimonios y redes sociales de Scarlett Córdova, a su criterio (punto 6 de los <RouterLink :to="{ name: 'terms' }">términos y condiciones</RouterLink>). La autorización cubre también lo que compartiste antes. Tu peso, tus medidas, tus respuestas de salud y tus datos de contacto nunca se publican.
        </p>
        <p>
          Con los datos de marcas respondemos y damos seguimiento a las propuestas de colaboración. Un asistente redacta borradores de respuesta y una persona del equipo los revisa y aprueba antes de enviar cualquier correo.
        </p>
        <p>
          Para medir nuestras campañas usamos el píxel y la API de conversiones de Meta. Ese envío no incluye tus fotos, tu peso ni tus datos de salud.
        </p>
        <p>
          No vendemos ni alquilamos tus datos a nadie.
        </p>
      </section>

      <section>
        <h2>5. Quién puede verlos</h2>
        <p>
          Scarlett Córdova y su equipo, para acompañarte en tu asesoría o responder a tu marca. Cada persona del equipo está obligada a guardar confidencialidad y accede solo a lo necesario para su trabajo.
        </p>
        <p>
          Los proveedores que nos ayudan a operar el sitio (alojamiento, base de datos, correo, pagos con PayPhone y herramientas de redacción asistida), solo para prestar ese servicio y con obligación de confidencialidad.
        </p>
        <p>
          Las fotos y testimonios que se usen en publicidad o redes sociales los verá el público que vea esos anuncios y publicaciones.
        </p>
        <p>
          Las autoridades, solo cuando la ley lo exija.
        </p>
      </section>

      <section>
        <h2>6. Cómo los protegemos</h2>
        <p>
          Las contraseñas se guardan cifradas y las sesiones caducan solas. El sitio funciona siempre con conexión cifrada (HTTPS).
        </p>
        <p>
          Los datos de tu tarjeta nunca llegan a nuestros servidores: los guarda PayPhone. Al cancelar un plan borramos la tarjeta guardada.
        </p>
        <p>
          Los paneles de administración solo los abren cuentas autorizadas, con sesiones cortas, y el código del sitio no es público.
        </p>
        <p>
          Revisamos la seguridad del sitio de forma periódica. Si ocurre un incidente que afecte tus datos, te avisaremos y lo notificaremos a la autoridad como manda la LOPDP.
        </p>
      </section>

      <section>
        <h2>7. Cuánto tiempo los guardamos</h2>
        <p>
          Mientras tengas acceso a tu asesoría o productos y hasta 12 meses después, para que puedas volver y ver tu progreso. Pasado ese tiempo, o antes si nos lo pides, borramos tus respuestas de salud, tu peso y tus fotos de progreso. Los datos de las compras se guardan el tiempo que exige la ley tributaria. Los datos de marcas se guardan mientras exista la relación comercial o hasta que nos pidas borrarlos.
        </p>
      </section>

      <section>
        <h2>8. Tus derechos</h2>
        <p>
          Puedes pedir en cualquier momento ver tus datos, corregirlos, borrarlos, oponerte a un uso, llevártelos o retirar tu consentimiento. Escríbenos a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a> desde el correo de tu cuenta y te respondemos en los plazos de la LOPDP.
        </p>
        <p>
          Si retiras el consentimiento para tus fotos y datos de salud, los borramos y dejamos de usar tus fotos en publicidad nueva; lo ya publicado antes de tu pedido puede mantenerse. Sin los datos de salud no podemos seguir preparando tu plan personalizado.
        </p>
      </section>

      <section>
        <h2>9. Cookies y tecnologías similares</h2>
        <p>
          Para comparar los textos del botón que lleva a los planes, guardamos un identificador aleatorio en el almacenamiento de sesión de tu pestaña. Así podemos contar visitas, selecciones de plan, inicios de pago y compras por versión del botón. También contamos cuándo activas el campo de correo, empiezas a escribir y envías el formulario de la guía. Estas métricas solo registran el paso, sin el texto escrito. En el informe de esta prueba no incluimos tu nombre, correo, datos de tarjeta ni respuestas del cuestionario.
        </p>
        <p>
          Esta medición propia funciona de forma independiente de Meta. Si tu navegador envía la señal Do Not Track (DNT) o Global Privacy Control (GPC), omitimos esta prueba. Puedes elegir y pagar tu plan igualmente.
        </p>
        <p>
          Usamos cookies propias y de terceros (el píxel de Meta) para medir el tráfico y optimizar la publicidad. Puedes desactivarlas desde tu navegador, aunque algunas funciones del sitio pueden dejar de funcionar.
        </p>
      </section>

      <section>
        <h2>10. Cambios a esta política</h2>
        <p>
          Si la cambiamos, actualizamos la fecha de arriba y, si el cambio es importante, te avisaremos al correo de tu cuenta.
        </p>
      </section>

    </article>
  </main>
</template>

<style scoped lang="scss" src="@/styles/legal.scss"></style>
