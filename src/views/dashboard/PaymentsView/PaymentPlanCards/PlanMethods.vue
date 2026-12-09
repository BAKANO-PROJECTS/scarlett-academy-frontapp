<script setup lang="ts">
// Métodos de pago del plan: tarjeta y transferencia
defineProps<{
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'pay'): void
  (e: 'open-transfer'): void
}>()
</script>

<template>
  <div class="plan__methods">
    <button class="plan__method plan__method--card" :disabled="loading" @click="emit('pay')">
      <i class="fa-regular fa-credit-card" />
      <div class="plan__method-body">
        <span class="plan__method-title">
          {{ loading ? 'Preparando…' : 'Pago con tarjeta' }}
        </span>
        <span class="plan__method-hint">Acceso inmediato</span>
      </div>
    </button>
    <button class="plan__method" :disabled="loading" @click="emit('open-transfer')">
      <i class="fa-solid fa-building-columns" />
      <div class="plan__method-body">
        <span class="plan__method-title">Transferencia bancaria</span>
        <span class="plan__method-hint">Te guiamos por WhatsApp</span>
      </div>
    </button>
  </div>
</template>

<style lang="scss" scoped>
/* ── Payment methods ── */
.plan__methods {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.plan__method {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.9rem 1rem;
  border-radius: 0.75rem;
  font-family: $font-sans;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;

  i { font-size: 1.1rem; flex-shrink: 0; }

  &--card {
    background: $lpb-green-deep;
    border: none;
    color: $lpb-white;

    &:hover:not(:disabled) { background: $lpb-vino-light; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  }

  &--whatsapp {
    background: #128C7E;
    border: none;
    color: $lpb-white;

    &:hover:not(:disabled) { background: #0e6b5f; }
  }
}

.plan__method-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  text-align: left;
}

.plan__method-title {
  font-family: $font-mono;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: $lpb-white;
}

.plan__method-hint {
  font-family: $font-sans;
  font-size: 0.75rem;
  color: rgba($lpb-white, 0.85);
  font-weight: 500;
}
</style>
