<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  recipe: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <RouterLink :to="`/recipes/${recipe.id}`" class="card recipe-card">
    <div class="card-top">
      <span class="badge">{{ recipe.category?.name || 'Fără categorie' }}</span>
      <span class="difficulty">{{ recipe.difficulty }}</span>
    </div>

    <h3 class="recipe-title">{{ recipe.title }}</h3>

    <div class="meta-row">
      <span>⏱️ {{ recipe.prepMinutes }} min</span>
      <span>🍽️ {{ recipe.servings }} porții</span>
      <span>❤️ {{ recipe.likesCount ?? 0 }}</span>
    </div>

    <div class="nutrition-row">
      <span>🔥 {{ recipe.nutrition?.calories ?? 0 }} kcal/porție</span>
      <strong>{{ recipe.nutrition?.costLei ?? 0 }} lei/porție</strong>
    </div>
  </RouterLink>
</template>

<style scoped>
.recipe-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.15s, border-color 0.15s;
}

.recipe-card:hover {
  transform: translateY(-3px);
  border-color: var(--primary);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.difficulty {
  font-size: 12px;
  text-transform: capitalize;
  color: var(--muted);
  font-weight: 600;
}

.recipe-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
  color: var(--muted);
}

.nutrition-row {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: var(--accent);
}
</style>