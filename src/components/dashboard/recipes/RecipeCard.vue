<script setup lang="ts">
import type { Recipe } from '@/stores/dashboard'
import { categoryLabel } from './categoryLabel'

defineProps<{
  recipe: Recipe
}>()

const emit = defineEmits<{
  (e: 'open'): void
}>()
</script>

<template>
  <article class="recipe-card" @click="emit('open')">
    <div class="recipe-card__image">
      <img :src="recipe.image" :alt="recipe.title" />
      <span class="recipe-card__category">{{ categoryLabel(recipe.category) }}</span>
    </div>
    <div class="recipe-card__body">
      <h3 class="recipe-card__title">{{ recipe.title }}</h3>
      <div class="recipe-card__meta">
        <span><i class="fa-regular fa-clock" /> {{ recipe.time }}</span>
        <span><i class="fa-solid fa-user" /> {{ recipe.servings }}</span>
        <span><i class="fa-solid fa-fire" /> {{ recipe.calories }} kcal</span>
      </div>
      <div class="recipe-card__macros">
        <span class="recipe-card__macro recipe-card__macro--protein">P {{ recipe.protein }}g</span>
        <span class="recipe-card__macro recipe-card__macro--carbs">C {{ recipe.carbs }}g</span>
        <span class="recipe-card__macro recipe-card__macro--fats">G {{ recipe.fats }}g</span>
      </div>
      <div class="recipe-card__tags">
        <span v-for="tag in recipe.tags" :key="tag" class="recipe-card__tag">{{ tag }}</span>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped>
.recipe-card {
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1rem;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 40px rgba($lpb-black, 0.08);
  }

  &__image {
    position: relative;
    aspect-ratio: 4 / 3;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
    }

    &:hover img {
      transform: scale(1.05);
    }
  }

  &__category {
    position: absolute;
    top: 0.75rem;
    left: 0.75rem;
    background: $lpb-paper;
    color: $lpb-black;
    font-family: $font-mono;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.35rem 0.6rem;
    border-radius: 999px;
  }

  &__body {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  &__title {
    font-family: $font-display;
    font-size: 1.15rem;
    font-weight: 400;
    color: $lpb-black;
    margin: 0;
  }

  &__meta {
    display: flex;
    gap: 1rem;
    font-family: $font-sans;
    font-size: 0.8rem;
    color: $lpb-muted;

    i {
      margin-right: 0.25rem;
    }
  }

  &__macros {
    display: flex;
    gap: 0.5rem;
  }

  &__macro {
    font-family: $font-mono;
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    padding: 0.35rem 0.6rem;
    border-radius: 999px;
    background: $lpb-cream;
    color: $lpb-graphite;

    &--protein { background: rgba($lpb-green, 0.12); color: $lpb-green-deep; }
    &--carbs { background: rgba($alert-info, 0.12); color: $alert-info; }
    &--fats { background: rgba($lpb-amber, 0.12); color: darken($lpb-amber, 8%); }
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  &__tag {
    font-family: $font-mono;
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: $lpb-muted;
    padding: 0.25rem 0.5rem;
    border-radius: 999px;
    border: 1px solid var(--border);
  }
}
</style>
