<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Lesson } from '@/stores/dashboard'

defineProps<{
  courseId: string
  prevLesson: Lesson | null
  nextLesson: Lesson | null
}>()
</script>

<template>
  <div class="lesson-nav">
    <RouterLink
      v-if="prevLesson"
      :to="{ name: 'lesson', params: { courseId, lessonId: prevLesson.id } }"
      class="lesson-nav__link lesson-nav__link--prev"
    >
      <span class="lesson-nav__label">Anterior</span>
      <span class="lesson-nav__title">{{ prevLesson.title }}</span>
    </RouterLink>
    <div v-else class="lesson-nav__spacer" />
    <RouterLink
      v-if="nextLesson"
      :to="{ name: 'lesson', params: { courseId, lessonId: nextLesson.id } }"
      class="lesson-nav__link lesson-nav__link--next"
    >
      <span class="lesson-nav__label">Siguiente</span>
      <span class="lesson-nav__title">{{ nextLesson.title }}</span>
    </RouterLink>
  </div>
</template>

<style lang="scss" scoped>
.lesson-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;

  &__link {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 1rem;
    background: $lpb-white;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    transition: background 0.2s ease;

    &:hover {
      background: $lpb-cream;
    }

    &--next {
      text-align: right;
      align-items: flex-end;
    }
  }

  &__label {
    font-family: $font-mono;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: $lpb-muted;
  }

  &__title {
    font-family: $font-sans;
    font-size: 0.9rem;
    font-weight: 600;
    color: $lpb-black;
  }
}

@media (max-width: 720px) {
  .lesson-nav {
    grid-template-columns: 1fr;
  }

  .lesson-nav__spacer {
    display: none;
  }
}
</style>
