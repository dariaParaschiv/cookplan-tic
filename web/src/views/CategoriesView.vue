<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecipesStore } from '@/stores/recipes'

const store = useRecipesStore()

onMounted(() => {
  store.fetchCategories()
})
</script>

<template>
  <section>
    <div class="header">
      <h1>Categorii de rețete</h1>
      <p>Alege o categorie pentru a filtra rețetele asociate.</p>
    </div>

    <div v-if="store.error" class="error-box">{{ store.error }}</div>

    <div class="grid-cards">
      <div v-for="cat in store.categories" :key="cat.id" class="card cat-card">
        <div class="cat-icon">{{ cat.icon || '🍽️' }}</div>
        <h3>{{ cat.name }}</h3>
        <p class="cat-desc">{{ cat.description }}</p>
        <RouterLink :to="`/?categoryId=${cat.id}`" class="btn btn-outline">
          Vezi rețetele →
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.header {
  margin-bottom: 24px;
}

.header h1 {
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 6px;
}

.header p {
  color: var(--muted);
}

.cat-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cat-icon {
  font-size: 32px;
}

.cat-desc {
  color: var(--muted);
  font-size: 14px;
  margin-bottom: 8px;
}
</style>