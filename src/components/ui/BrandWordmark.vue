<script setup lang="ts">
defineProps<{ size?: 'sm' | 'md' | 'lg'; variant?: 'full' | 'mono' }>()
</script>

<template>
  <span class="wordmark" :class="[`wordmark--${size ?? 'md'}`, `wordmark--${variant ?? 'full'}`]" aria-label="Scarlett Cordova">
    <div v-if="variant !== 'mono'" class="wordmark__full">
      <span class="wordmark__name">Scarlett</span>
      <span class="wordmark__name wordmark__name--accent">Cordova</span>
    </div>

    <div v-else class="wordmark__mono">
      <span class="wordmark__dot" aria-hidden="true"></span>
      <span class="wordmark__initials">SC</span>
    </div>
  </span>
</template>

<style lang="scss" scoped>
.wordmark {
  display: inline-flex;
  align-items: center;
  color: currentColor;
  white-space: nowrap;
}

.wordmark__full {
  display: flex;
  align-items: baseline;
  gap: .3em;
  line-height: 1;
}

.wordmark__name {
  font-family: 'Montserrat', $font-sans;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.03em;

  &--accent { color: var(--wordmark-accent, #{$lpb-bronze}); }
}

.wordmark__mono {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1;
  gap: 2px;
}

.wordmark__dot {
  width: 0.35em;
  height: 0.35em;
  border-radius: 50%;
  background: $lpb-gold;
}

.wordmark__initials {
  font-family: $font-display;
  font-style: italic;
  font-weight: 500;
  letter-spacing: -0.05em;
}

.wordmark--sm {
  .wordmark__name { font-size: 1.1rem; }
  .wordmark__initials { font-size: 1.1rem; }
}

.wordmark--md {
  .wordmark__name { font-size: 1.5rem; }
  .wordmark__initials { font-size: 1.8rem; }
}

.wordmark--lg {
  .wordmark__name { font-size: 2.8rem; }
  .wordmark__initials { font-size: 3.2rem; }
}
</style>
