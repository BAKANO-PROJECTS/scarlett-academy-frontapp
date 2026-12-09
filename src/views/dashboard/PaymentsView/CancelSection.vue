<script setup lang="ts">
import type { Renewal } from '@/services/paymentService'

defineProps<{
  renewal: Renewal | null
  isActive: boolean
  isCanceled: boolean
  cancelLoading: boolean
  accessUntilLabel: string
}>()

const emit = defineEmits<{
  (e: 'cancel-subscription'): void
}>()
</script>

<template>
  <section v-if="isActive && !isCanceled" class="cancel">
    <div class="cancel__content">
      <div>
        <h3 class="cancel__title">Cancelar suscripción</h3>
        <p class="cancel__text">
          Puedes cancelar para que no se renueve automáticamente. Borramos tu tarjeta guardada y sigues con acceso hasta el final de tu período pagado. <strong>No aplicamos reembolsos.</strong>
        </p>
        <p v-if="renewal?.status === 'active' && renewal.trialEndsAt" class="cancel__text">
          Estás en tu <strong>prueba gratis</strong> hasta el
          {{ new Date(renewal.trialEndsAt).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' }) }}.
          Ese día se cobran <strong>${{ renewal.amount }} USD</strong> con tu {{ renewal.card }}. Si cancelas antes, no pagas nada.
        </p>
        <p v-else-if="renewal?.status === 'active'" class="cancel__text">
          Próxima renovación: <strong>${{ renewal.amount }} USD</strong> el
          {{ new Date(renewal.nextChargeAt).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Guayaquil' }) }}
          con tu {{ renewal.card }}.
        </p>
        <p v-else-if="renewal?.status === 'past_due'" class="cancel__text">
          No pudimos cobrar tu última renovación y no la volveremos a intentar. Para seguir, vuelve a pagar tu asesoría.
        </p>
      </div>
      <button class="cancel__btn" :disabled="cancelLoading" @click="emit('cancel-subscription')">
        {{ cancelLoading ? 'Procesando…' : 'Cancelar suscripción' }}
      </button>
    </div>
  </section>

  <section v-else-if="isCanceled" class="cancel cancel--canceled">
    <p>
      <i class="fa-solid fa-circle-info" />
      Tu suscripción está cancelada. Seguirás con acceso hasta el {{ accessUntilLabel }}.
    </p>
  </section>
</template>

<style lang="scss" scoped>
.cancel {
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1rem;
  padding: 1.25rem 1.5rem;

  &--canceled {
    font-family: $font-sans;
    font-size: 0.9rem;
    color: $lpb-graphite;
    background: $lpb-cream;

    i {
      color: $lpb-amber;
      margin-right: 0.35rem;
    }
  }
}

.cancel__content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.cancel__title {
  font-family: $font-display;
  font-size: 1.15rem;
  font-weight: 400;
  color: $lpb-black;
  margin: 0;
}

.cancel__text {
  font-family: $font-sans;
  font-size: 0.9rem;
  color: $lpb-graphite;
  margin: 0.25rem 0 0;
  max-width: 60ch;

  strong {
    color: $lpb-black;
  }
}

.cancel__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-family: $font-mono;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.75rem 1.25rem;
  border-radius: 999px;
  border: 1px solid rgba($alert-error, 0.3);
  background: $lpb-white;
  color: $alert-error;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: $alert-error;
    color: $lpb-white;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
</style>
