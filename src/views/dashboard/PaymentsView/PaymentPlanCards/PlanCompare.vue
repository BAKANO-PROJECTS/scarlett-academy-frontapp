<script setup lang="ts">
// Comparativa de precio regular vs. preventa
defineProps<{
  price: number
  regularPrice: number
}>()
</script>

<template>
  <div class="plan__compare">
    <div class="plan__compare-row">
      <span class="plan__compare-label">Valor regular</span>
      <span class="plan__compare-old">USD {{ regularPrice }}</span>
    </div>
    <div class="plan__compare-row">
      <span class="plan__compare-label">Precio preventa</span>
      <span class="plan__compare-new">USD {{ price }}</span>
    </div>
    <div class="plan__compare-divider" />
    <div class="plan__compare-row plan__compare-row--total">
      <span class="plan__compare-label">Ahorras</span>
      <span class="plan__compare-save">USD {{ regularPrice - price }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* ── Price comparison ── */
.plan__compare {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.85rem 1rem;
  background: $lpb-cream;
  border-radius: 0.75rem;
}

.plan__compare-row {
  display: flex;
  justify-content: space-between;
  align-items: center;

  &--total { padding-top: 0.35rem; }
}

.plan__compare-label {
  font-family: $font-sans;
  font-size: 0.8rem;
  color: $lpb-graphite;
}

.plan__compare-old {
  font-family: $font-sans;
  font-size: 0.85rem;
  color: $lpb-muted;
  text-decoration: line-through;
}

.plan__compare-new {
  font-family: $font-mono;
  font-size: 0.85rem;
  font-weight: 700;
  color: $lpb-green-deep;
}

.plan__compare-divider {
  height: 1px;
  background: var(--border);
  margin: 0.15rem 0;
}

.plan__compare-save {
  font-family: $font-mono;
  font-size: 0.85rem;
  font-weight: 700;
  color: $lpb-green-deep;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
</style>
