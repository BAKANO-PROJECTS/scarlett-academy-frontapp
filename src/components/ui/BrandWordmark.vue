<script setup lang="ts">
defineProps<{ size?: 'sm' | 'md' | 'lg'; variant?: 'full' | 'mono'; dark?: boolean }>()
</script>

<template>
  <span class="wordmark" :class="['wordmark--' + (size ?? 'md'), { dark }]">
    <img v-if="variant === 'mono'" src="/letts/icon.png" alt="Lett’s" width="40" height="40" />
    <template v-else>
      <img :src="dark ? '/letts/wordmark-dark.png' : '/letts/wordmark.png'" alt="Lett’s" width="650" height="216" />
      <span>by Scarlett Córdova</span>
    </template>
  </span>
</template>

<style scoped lang="scss">
.wordmark {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: .15rem;
  color: $letts-piel;
  font: 650 .75rem/1.15 $font-sans;
  letter-spacing: -.02em;
  white-space: nowrap;
  &.dark { color: $letts-cacao; }
  img { width: 8.2rem; height: auto; }
  img[width="40"] { width: 2.5rem; }
  &--sm { font-size: .64rem; img[width="650"] { width: 6.8rem; } }
  &--lg { font-size: 1rem; img[width="650"] { width: 13rem; } }
}
</style>
