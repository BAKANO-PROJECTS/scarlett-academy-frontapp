<script setup lang="ts">
import type { Lesson } from '@/stores/dashboard'

defineProps<{
  lesson: Lesson
}>()

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <div class="lesson-meta">
    <div>
      <h1 class="lesson-meta__title">{{ lesson.title }}</h1>
      <p class="lesson-meta__description">{{ lesson.description }}</p>
    </div>
    <button
      v-if="!lesson.isCompleted"
      class="lesson-meta__complete"
      type="button"
      @click="emit('complete')"
    >
      Marcar como completada
    </button>
    <span v-else class="lesson-meta__completed">✓ Clase completada</span>
  </div>
</template>

<style lang="scss" scoped>
.lesson-meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5rem;
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1rem;
  padding: 1.5rem;

  &__title {
    font-family: $font-display;
    font-size: 1.5rem;
    font-weight: 400;
    color: $lpb-black;
    margin: 0;
  }

  &__description {
    font-family: $font-sans;
    font-size: 0.95rem;
    color: $lpb-graphite;
    margin: 0.5rem 0 0;
    max-width: 720px;
    line-height: 1.6;
  }

  &__complete {
    flex-shrink: 0;
    background: $lpb-green;
    color: $lpb-white;
    font-family: $font-mono;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.85rem 1.25rem;
    border-radius: 999px;
    transition: background 0.2s ease;

    &:hover {
      background: $lpb-green-dark;
      color: $lpb-white;
    }
  }

  &__completed {
    flex-shrink: 0;
    font-family: $font-mono;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $lpb-green-deep;
    padding: 0.85rem 1.25rem;
    border-radius: 999px;
    background: rgba($lpb-green, 0.12);
  }
}

@media (max-width: 720px) {
  .lesson-meta {
    flex-direction: column;
  }
}
</style>
