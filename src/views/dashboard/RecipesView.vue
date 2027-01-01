<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDashboardStore, type Recipe } from '@/stores/dashboard'
import RecipeCard from '@/components/dashboard/recipes/RecipeCard.vue'
import RecipeModal from '@/components/dashboard/recipes/RecipeModal.vue'

const dashboardStore = useDashboardStore()

const selectedCategory = ref<Recipe['category'] | 'todas'>('todas')
const selectedRecipe = ref<Recipe | null>(null)

const categories: { value: Recipe['category'] | 'todas'; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'desayuno', label: 'Desayuno' },
  { value: 'almuerzo', label: 'Almuerzo' },
  { value: 'cena', label: 'Cena' },
  { value: 'snack', label: 'Snack' },
  { value: 'postre', label: 'Postre' },
]

const filteredRecipes = computed(() =>
  dashboardStore.recipesByCategory(selectedCategory.value),
)

const totalMacros = computed(() => {
  return filteredRecipes.value.reduce(
    (acc, recipe) => {
      acc.calories += recipe.calories
      acc.protein += recipe.protein
      acc.carbs += recipe.carbs
      acc.fats += recipe.fats
      return acc
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  )
})

const averageCalories = computed(() => {
  if (filteredRecipes.value.length === 0) return 0
  return Math.round(totalMacros.value.calories / filteredRecipes.value.length)
})

function openRecipe(recipe: Recipe) {
  selectedRecipe.value = recipe
}

function closeRecipe() {
  selectedRecipe.value = null
}
</script>

<template>
  <div class="recipes-view-wrapper">
    <div class="recipes-page">
      <div class="recipes-view">
      <section class="stats">
      <div class="stat-card">
        <span class="stat-card__value">{{ filteredRecipes.length }}</span>
        <span class="stat-card__label">Recetas disponibles</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__value">{{ averageCalories }}</span>
        <span class="stat-card__label">Promedio de calorías</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__value">{{ totalMacros.protein }}g</span>
        <span class="stat-card__label">Proteína total</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__value">{{ totalMacros.carbs }}g</span>
        <span class="stat-card__label">Carbos total</span>
      </div>
    </section>

    <section class="filters">
      <button
        v-for="category in categories"
        :key="category.value"
        class="filter-btn"
        :aria-pressed="selectedCategory === category.value"
        :class="{ 'filter-btn--active': selectedCategory === category.value }"
        type="button"
        @click="selectedCategory = category.value"
      >
        {{ category.label }}
      </button>
    </section>

    <section :key="selectedCategory" class="recipe-grid letts-change">
      <RecipeCard
        v-for="recipe in filteredRecipes"
        :key="recipe.id"
        :recipe="recipe"
        @open="openRecipe(recipe)"
      />
    </section>

    <div v-if="filteredRecipes.length === 0" class="empty-state">
      <p>No hay recetas en esta categoría.</p>
    </div>
      </div>
    </div>

    <RecipeModal :recipe="selectedRecipe" @close="closeRecipe" />
  </div>
</template>

<style lang="scss" scoped>
.recipes-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.stat-card {
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1rem;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;

  &__value {
    font-family: $font-display;
    font-size: 1.75rem;
    color: $lpb-black;
  }

  &__label {
    font-family: $font-sans;
    font-size: 0.85rem;
    color: $lpb-muted;
  }
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.55rem 1rem;
  border-radius: 999px;
  background: $lpb-white;
  border: 1px solid var(--border);
  color: $lpb-graphite;
  font-family: $font-mono;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;

  &:hover {
    background: rgba($lpb-green, 0.08);
  }

  &--active {
    background: $lpb-black;
    color: $lpb-white;
    border-color: $lpb-black;
  }
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: $lpb-muted;
  font-family: $font-sans;
}

@media (max-width: 1200px) {
  .recipe-grid { grid-template-columns: repeat(2, 1fr); }
  .stats { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 720px) {
  .recipe-grid { grid-template-columns: 1fr; }
  .stats { grid-template-columns: repeat(2, 1fr); }
}
</style>
