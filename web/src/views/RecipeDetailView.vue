<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useRecipesStore } from '@/stores/recipes'

const route = useRoute()
const store = useRecipesStore()

const targetServings = ref(2)

const recipe = computed(() => store.currentRecipe)

// Factorul de scalare recalculat reactiv când schimbăm numărul de porții
const scaleFactor = computed(() => {
  if (!recipe.value || !recipe.value.servings) return 1
  return targetServings.value / recipe.value.servings
})

const scaledIngredients = computed(() => {
  if (!recipe.value?.ingredients) return []
  return recipe.value.ingredients.map((item) => ({
    ...item,
    scaledAmount: Math.round(item.amount * scaleFactor.value * 10) / 10,
  }))
})

const totalCost = computed(() => {
  const perServing = recipe.value?.nutrition?.costLei ?? 0
  return Math.round(perServing * targetServings.value)
})

const totalCalories = computed(() => {
  const perServing = recipe.value?.nutrition?.calories ?? 0
  return Math.round(perServing * targetServings.value)
})

function changeServings(delta) {
  const next = targetServings.value + delta
  if (next >= 1 && next <= 20) {
    targetServings.value = next
  }
}

onMounted(async () => {
  await store.fetchRecipeById(route.params.id)
  if (store.currentRecipe?.servings) {
    targetServings.value = store.currentRecipe.servings
  }
})
</script>

<template>
  <section>
    <RouterLink to="/" class="btn btn-outline back-btn">← Înapoi la rețete</RouterLink>

    <div v-if="store.error" class="error-box">{{ store.error }}</div>
    <div v-else-if="store.loading" class="empty-state">Se încarcă rețeta...</div>

    <div v-else-if="recipe" class="card detail-card">
      <div class="detail-header">
        <div>
          <span class="badge">{{ recipe.category?.name }}</span>
          <h1>{{ recipe.title }}</h1>
        </div>
        <div class="likes-pill">❤️ {{ recipe.likesCount ?? 0 }} aprecieri</div>
      </div>

      <div class="stats-grid">
        <div class="stat-box">
          <small>Timp preparare</small>
          <strong>⏱️ {{ recipe.prepMinutes }} min</strong>
        </div>
        <div class="stat-box">
          <small>Dificultate</small>
          <strong style="text-transform: capitalize">{{ recipe.difficulty }}</strong>
        </div>
        <div class="stat-box">
          <small>Cost total ({{ targetServings }} porții)</small>
          <strong>💰 {{ totalCost }} lei</strong>
        </div>
        <div class="stat-box">
          <small>Calorii totale</small>
          <strong>🔥 {{ totalCalories }} kcal</strong>
        </div>
      </div>

      <!-- Scalare live a porțiilor -->
      <div class="scaler-box">
        <div>
          <strong>🔄 Scalare porții</strong>
          <p class="muted">Original: {{ recipe.servings }} porții</p>
        </div>
        <div class="scaler-controls">
          <button class="btn btn-outline" @click="changeServings(-1)">−</button>
          <span class="servings-num">{{ targetServings }}</span>
          <button class="btn btn-outline" @click="changeServings(1)">+</button>
        </div>
      </div>

      <div class="content-grid">
        <div>
          <h2>Ingrediente ({{ targetServings }} porții)</h2>
          <ul class="ingredients-list">
            <li v-for="(ing, idx) in scaledIngredients" :key="idx">
              <span>{{ ing.name }}</span>
              <strong>{{ ing.scaledAmount }} {{ ing.unit }}</strong>
            </li>
          </ul>
        </div>

        <div>
          <h2>Mod de preparare</h2>
          <p class="steps-text">{{ recipe.steps }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.back-btn {
  margin-bottom: 16px;
}

.detail-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.detail-header h1 {
  font-size: 28px;
  margin-top: 8px;
}

.likes-pill {
  background: #fef2f2;
  color: #be123c;
  padding: 8px 14px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 14px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.stat-box {
  background: var(--bg);
  padding: 12px 14px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-box small {
  color: var(--muted);
  font-size: 12px;
}

.scaler-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  border-radius: 10px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.muted {
  color: var(--muted);
  font-size: 13px;
}

.scaler-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.servings-num {
  font-size: 20px;
  font-weight: 800;
  min-width: 32px;
  text-align: center;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
}

h2 {
  font-size: 18px;
  margin-bottom: 12px;
}

.ingredients-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ingredients-list li {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--bg);
  border-radius: 8px;
}

.steps-text {
  color: var(--text);
  white-space: pre-line;
}
</style>