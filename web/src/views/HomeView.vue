<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRecipesStore } from '@/stores/recipes'
import RecipeCard from '@/components/RecipeCard.vue'

const route = useRoute()
const store = useRecipesStore()

const search = ref('')
const categoryId = ref(route.query.categoryId || '')
const difficulty = ref('')
const maxMinutes = ref('')
const sortBy = ref('title')
const sortDir = ref('asc')

function loadRecipes() {
  store.fetchRecipes({
    search: search.value,
    categoryId: categoryId.value,
    difficulty: difficulty.value,
    maxMinutes: maxMinutes.value,
    sortBy: sortBy.value,
    sortDir: sortDir.value,
  })
}

function resetFilters() {
  search.value = ''
  categoryId.value = ''
  difficulty.value = ''
  maxMinutes.value = ''
  sortBy.value = 'title'
  sortDir.value = 'asc'
}

watch([search, categoryId, difficulty, maxMinutes, sortBy, sortDir], loadRecipes)

onMounted(async () => {
  await store.fetchCategories()
  loadRecipes()
})
</script>

<template>
  <section>
    <div class="hero">
      <h1>Rețete cu scalare inteligentă a porțiilor</h1>
      <p>Filtrează după timpul disponibil, buget sau calorii și adaptează cantitățile live.</p>
    </div>

    <div class="card filters-bar">
      <input v-model="search" type="text" placeholder="🔍 Caută o rețetă..." />

      <select v-model="categoryId">
        <option value="">Toate categoriile</option>
        <option v-for="cat in store.categories" :key="cat.id" :value="cat.id">
          {{ cat.icon }} {{ cat.name }}
        </option>
      </select>

      <select v-model="difficulty">
        <option value="">Orice dificultate</option>
        <option value="ușor">Ușor</option>
        <option value="mediu">Mediu</option>
        <option value="greu">Greu</option>
      </select>

      <input
        v-model="maxMinutes"
        type="number"
        min="5"
        max="180"
        placeholder="⏱️ Am doar X min"
      />

      <select v-model="sortBy">
        <option value="title">Sortează: Titlu</option>
        <option value="prepMinutes">Sortează: Timp (min)</option>
        <option value="calories">Sortează: Calorii</option>
        <option value="costLei">Sortează: Cost (lei)</option>
        <option value="likesCount">Sortează: Aprecieri</option>
      </select>

      <select v-model="sortDir">
        <option value="asc">Crescător ↑</option>
        <option value="desc">Descrescător ↓</option>
      </select>

      <button class="btn btn-outline" @click="resetFilters">Resetează</button>
    </div>

    <div v-if="store.error" class="error-box">{{ store.error }}</div>

    <div v-if="store.loading" class="empty-state">Se încarcă rețetele...</div>

    <div v-else-if="store.recipes.length === 0" class="empty-state card">
      Nu am găsit nicio rețetă pentru filtrele alese.
    </div>

    <div v-else class="grid-cards">
      <RecipeCard v-for="recipe in store.recipes" :key="recipe.id" :recipe="recipe" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  margin-bottom: 20px;
}

.hero h1 {
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 6px;
}

.hero p {
  color: var(--muted);
}

.filters-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin-bottom: 24px;
}
</style>