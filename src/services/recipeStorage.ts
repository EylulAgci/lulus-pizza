import { SAMPLE_RECIPES } from '../data/sampleRecipes'
import type { Recipe, RecipeInput } from '../interfaces/recipe'

const STORAGE_KEY = 'recipe-website:recipes'

function newId(): string {
  return crypto.randomUUID()
}

function save(recipes: Recipe[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes))
}

function buildSamples(): Recipe[] {
  const now = Date.now()
  // Örnekler listede eklendikleri sırayla görünsün diye zamanları birer saniye arayla verilir.
  return SAMPLE_RECIPES.map((input, i) => {
    const time = new Date(now - i * 1000).toISOString()
    return { ...input, id: newId(), createdAt: time, updatedAt: time }
  })
}

/**
 * Bütün tarifleri döndürür. Defter hiç oluşturulmadıysa örnek tariflerle başlatılır.
 * Kullanıcı bütün tarifleri silerse defter boş kalır; örnekler geri gelmez.
 */
export function getRecipes(): Recipe[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    const samples = buildSamples()
    save(samples)
    return samples
  }
  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? (data as Recipe[]) : []
  } catch {
    return []
  }
}

export function getRecipe(id: string): Recipe | undefined {
  return getRecipes().find((recipe) => recipe.id === id)
}

export function createRecipe(input: RecipeInput): Recipe {
  const now = new Date().toISOString()
  const recipe: Recipe = { ...input, id: newId(), createdAt: now, updatedAt: now }
  save([recipe, ...getRecipes()])
  return recipe
}

export function updateRecipe(id: string, input: RecipeInput): Recipe | undefined {
  const recipes = getRecipes()
  const index = recipes.findIndex((recipe) => recipe.id === id)
  if (index === -1) return undefined
  const updated: Recipe = { ...recipes[index], ...input, id, updatedAt: new Date().toISOString() }
  recipes[index] = updated
  save(recipes)
  return updated
}

export function deleteRecipe(id: string): boolean {
  const recipes = getRecipes()
  const rest = recipes.filter((recipe) => recipe.id !== id)
  if (rest.length === recipes.length) return false
  save(rest)
  return true
}

/** Örnek tarifleri yeniden ekler; kullanıcının kendi tarifleri korunur. */
export function restoreSamples(): void {
  const own = getRecipes()
  const titles = new Set(own.map((recipe) => recipe.title))
  const missing = buildSamples().filter((recipe) => !titles.has(recipe.title))
  save([...own, ...missing])
}

export function newItemId(): string {
  return newId()
}
