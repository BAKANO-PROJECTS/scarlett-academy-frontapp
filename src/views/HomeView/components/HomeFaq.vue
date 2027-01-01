<script setup lang="ts">
/** Preguntas frecuentes; las de fecha y precio salen de la preventa vigente. */
import { computed } from 'vue'
import { COACHING_START } from '@/config/coaching'
import { smoothToggle } from '@/composables/useSmoothDetails'
import { useHomePricing } from '../usePricing'

const { sale, deadlineLabel, afterLabel, launched } = useHomePricing()

const FAQS = computed(() => [
  { q: '¿Es un plan igual para todas?', a: 'No. Tu plan se arma según lo que respondas en el formulario: tu objetivo, tu experiencia, dónde y cuántos días entrenas, y cualquier lesión o condición de salud.' },
  { q: '¿Cuándo completo el cuestionario?', a: 'Después de confirmar tu pago. Te enviamos el acceso al correo de la compra. Entra con ese correo en Mi asesoría y completa el cuestionario.' },
  { q: '¿Qué necesito para entrenar en casa?', a: 'Necesitas mancuernas. Con ellas puedes seguir tu rutina de fuerza en casa. Si vas al gimnasio, puedes usar pesas y máquinas.' },
  { q: '¿Y si tengo una lesión o una condición de salud?', a: 'La marcas en el formulario y Scarlett la revisa antes de enviarte tu plan. En embarazo o postparto se pide la autorización de tu médico.' },
  ...(sale.value ? [
    { q: '¿Cuándo arranca?', a: launched.value ? 'Empezamos hoy. Tu plan cuenta desde la confirmación del pago.' : `Si compras antes del ${COACHING_START}, tus meses cuentan desde ese día.` },
    { q: '¿Hasta cuándo es la preventa?', a: `Hasta el ${deadlineLabel.value} a las 23:59, hora de Ecuador continental. Desde el ${afterLabel.value} las nuevas compras tienen precio normal.` },
  ] : []),
  { q: '¿Cómo se renueva el plan?', a: 'Se cobra el importe que aceptas hoy al terminar cada periodo. Puedes cancelar la renovación en Mi cuenta → Pagos.' },
  { q: '¿Cómo pago?', a: 'Paga con Visa o Mastercard en PayPhone para activar la renovación automática de tu asesoría.' },
])
</script>

<template>
  <section id="preguntas" class="band band--light" aria-labelledby="faq-title">
    <div class="wrap wrap--narrow">
      <h2 id="faq-title" class="display display--md">Preguntas<br /><span>frecuentes.</span></h2>
      <div class="faq">
        <details v-for="f in FAQS" :key="f.q" name="faq">
          <summary @click="smoothToggle">{{ f.q }}<span aria-hidden="true">+</span></summary>
          <p>{{ f.a }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/band';

.faq { display: flex; flex-direction: column; gap: .75rem;
  details { background: $lpb-celeste; border-radius: 20px; padding: 0 1.25rem; }
  summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 64px; font-weight: 700; font-size: 1rem;
    &::-webkit-details-marker { display: none; } span { font-size: 1.5rem; color: $orange; transition: rotate .35s $ease-soft; } }
  details[open]:not([data-closing]) summary span { rotate: 45deg; }
  details p { padding-bottom: 1.25rem; color: rgba($ink, .75); } }
</style>
