<script setup lang="ts">
import PlanCompare from './PaymentPlanCards/PlanCompare.vue'
import PlanMethods from './PaymentPlanCards/PlanMethods.vue'

defineProps<{
  loading: boolean
  /** Precio vigente en dólares. */
  price: number
  regularPrice: number
  isPresale: boolean
  accessMonths: number
}>()

const emit = defineEmits<{
  (e: 'pay'): void
  (e: 'open-transfer'): void
}>()
</script>

<template>
  <section class="plans">
    <h3 class="plans__title">El reto</h3>
    <div class="plans__grid plans__grid--single">
      <div class="plan plan--featured">
        <div v-if="isPresale" class="plan__badge plan__badge--featured">Preventa</div>

        <div class="plan__header">
          <span class="plan__name">Reto {{ accessMonths }} meses</span>
        </div>
        <div class="plan__pricing">
          <span class="plan__price plan__price--big">USD {{ price }}</span>
          <span class="plan__year">pago único</span>
        </div>

        <p class="plan__desc">
          Acceso completo durante {{ accessMonths }} meses desde que se aprueba tu pago.
        </p>

        <PlanCompare v-if="isPresale" :price="price" :regular-price="regularPrice" />

        <PlanMethods :loading="loading" @pay="emit('pay')" @open-transfer="emit('open-transfer')" />
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.plans {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.plans__title {
  font-family: $font-display;
  font-size: 1.25rem;
  font-weight: 400;
  color: $lpb-black;
  margin: 0;
}

.plans__grid--single {
  max-width: 520px;
}

.plans__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.plan {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1.25rem;
  padding: 2rem 1.5rem 1.5rem;
  transition: box-shadow 0.25s ease;

  &--featured {
    border-color: $lpb-green;
    box-shadow: 0 12px 32px rgba($lpb-green, 0.1);
  }

  &--soon {
    background: rgba($lpb-white, 0.6);
  }
}

.plan__badge {
  position: absolute;
  top: -0.6rem;
  left: 50%;
  transform: translateX(-50%);
  font-family: $font-mono;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.4rem 0.85rem;
  border-radius: 999px;
  white-space: nowrap;

  &--simple { background: rgba($lpb-black, 0.06); color: $lpb-muted; }
  &--featured { background: $lpb-green; color: $lpb-white; }
  &--soon { background: rgba($lpb-black, 0.06); color: $lpb-muted; }
}

.plan__header {
  margin-top: 0.5rem;
}

.plan__name {
  font-family: $font-display;
  font-size: 1.15rem;
  font-weight: 400;
  color: $lpb-black;
}

.plan__pricing {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
}

.plan__price {
  font-family: $font-display;
  font-size: 2rem;
  font-weight: 500;
  color: $lpb-green-deep;
  line-height: 1.1;

  &--big {
    font-size: 2.4rem;
    font-weight: 600;
  }
}

.plan__period,
.plan__year {
  font-family: $font-mono;
  font-size: 0.7rem;
  color: $lpb-muted;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.plan__desc {
  font-family: $font-sans;
  font-size: 0.9rem;
  color: $lpb-graphite;
  margin: 0;
  line-height: 1.5;
  flex: 1 1 auto;
}

/* ── Deal callout: 6 → 12 months ── */
.plan__deal {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  background: linear-gradient(135deg, rgba($lpb-amber, 0.1) 0%, rgba($lpb-amber, 0.04) 100%);
  border: 1px solid rgba($lpb-amber, 0.2);
  border-radius: 0.75rem;
}

.plan__deal-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $lpb-amber;
  border-radius: 50%;
  flex-shrink: 0;
  color: $lpb-black;
  font-size: 1rem;
}

.plan__deal-cols {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.plan__deal-col {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.plan__deal-label {
  font-family: $font-mono;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: $lpb-muted;
}

.plan__deal-value {
  font-family: $font-display;
  font-size: 1.1rem;
  font-weight: 500;
  color: $lpb-black;

  &--highlight {
    color: $lpb-green-deep;
    font-weight: 600;
  }
}

.plan__deal-arrow {
  color: $lpb-muted;
  font-size: 1rem;
}

/* ── Shared values ── */
.plan__values {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.75rem;
  background: $lpb-cream;
  border-radius: 0.75rem;
}

.plan__regular {
  font-family: $font-sans;
  font-size: 0.8rem;
  color: $lpb-muted;
  text-decoration: line-through;

  strong { color: $lpb-graphite; }
}

.plan__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  background: $lpb-black;
  color: $lpb-white;
  font-family: $font-mono;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.9rem 1.25rem;
  border-radius: 999px;
  transition: background 0.2s ease, opacity 0.2s ease;
  cursor: pointer;

  &:hover:not(:disabled) { background: $lpb-ink; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &--disabled { opacity: 0.5; cursor: not-allowed; }
}

@media (max-width: 900px) {
  .plans__grid { grid-template-columns: 1fr; }

  .plan__badge {
    position: static;
    transform: none;
    width: fit-content;
  }

  .plan__header { margin-top: 0; }
}
</style>
