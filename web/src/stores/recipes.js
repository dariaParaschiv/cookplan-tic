import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useRecipesStore = defineStore('recipes', () => {
  const categories = ref([])
  const recipes = ref([])
  const currentRecipe = ref(null)
  const loading = ref(false)
  const error = ref('')

  async function fetchCategories() {
    error.value = ''
    try {
      const res = await fetch('/api/categories')
      if (!res.ok) throw new Error('Nu am putut încărca categoriile.')
      categories.value = await res.json()
    } catch (err) {
      error.value = err.message
    }
  }

  async function fetchRecipes(filters = {}) {
    loading.value = true
    error.value = ''
    try {
      const params = new URLSearchParams()
      if (filters.categoryId) params.set('categoryId', filters.categoryId)
      if (filters.difficulty) params.set('difficulty', filters.difficulty)
      if (filters.maxMinutes) params.set('maxMinutes', filters.maxMinutes)
      if (filters.search) params.set('search', filters.search)
      if (filters.sortBy) params.set('sortBy', filters.sortBy)
      if (filters.sortDir) params.set('sortDir', filters.sortDir)

      const qs = params.toString()
      const res = await fetch(qs ? `/api/recipes?${qs}` : '/api/recipes')
      if (!res.ok) throw new Error('Nu am putut încărca rețetele.')
      recipes.value = await res.json()
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  async function fetchRecipeById(id) {
    loading.value = true
    error.value = ''
    currentRecipe.value = null
    try {
      const res = await fetch(`/api/recipes/${id}`)
      if (!res.ok) throw new Error('Rețeta nu a fost găsită.')
      currentRecipe.value = await res.json()
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  return {
    categories,
    recipes,
    currentRecipe,
    loading,
    error,
    fetchCategories,
    fetchRecipes,
    fetchRecipeById,
  }
})