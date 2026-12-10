import { countToppings, DOUGH_INGREDIENTS, SAUCE_INGREDIENTS } from '../data/pizzaWorkshop'
import type { Ingredient, RecipeInput, RecipeStep } from '../interfaces/recipe'
import type { AddedIngredient, BakeSetting, PlacedTopping, WorkshopIngredient } from '../interfaces/workshop'
import { newItemId } from './recipeStorage'

interface PizzaWork {
  title: string
  servings: number
  dough: AddedIngredient[]
  sauce: AddedIngredient[]
  toppings: PlacedTopping[]
  bake: BakeSetting
}

const toIngredients = (items: AddedIngredient[], definitions: WorkshopIngredient[], group: string): Ingredient[] =>
  items.flatMap((item) => {
    const definition = definitions.find((d) => d.id === item.ingredientId)
    return definition ? [{ id: newItemId(), name: definition.name, amount: item.amount, unit: item.unit, group }] : []
  })

/** "un, su ve maya" gibi Türkçe bir liste yazar. */
function joinNames(names: string[]): string {
  const lower = names.map((name) => name.toLocaleLowerCase('tr'))
  if (lower.length <= 1) return lower.join('')
  return `${lower.slice(0, -1).join(', ')} ve ${lower[lower.length - 1]}`
}

/** Cümlenin ilk harfini Türkçe kurallarına göre büyütür (ılık → Ilık). */
const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('tr') + text.slice(1)

const step = (text: string, minutes: number | null): RecipeStep => ({ id: newItemId(), text: capitalize(text), minutes })

/** Atölyede hazırlanan pizzayı defterdeki diğer tariflerle aynı yapıda bir tarife çevirir. */
export function pizzaToRecipe(work: PizzaWork): RecipeInput {
  const dough = toIngredients(work.dough, DOUGH_INGREDIENTS, 'Hamur')
  const sauce = toIngredients(work.sauce, SAUCE_INGREDIENTS, 'Sos')
  const toppingRows = countToppings(work.toppings)
  const toppings: Ingredient[] = toppingRows.map((row) => ({ id: newItemId(), name: row.name, amount: row.count, unit: row.unit, group: 'Üzeri' }))

  const steps: RecipeStep[] = [
    step(`${joinNames(dough.map((item) => item.name))} mikserin kasesine alınır ve yumuşak bir hamur olana kadar yoğrulur.`, 10),
    step('Hamurun üzeri örtülür ve ılık bir yerde ikiye katlanana kadar mayalanmaya bırakılır.', 45),
    step(`${joinNames(sauce.map((item) => item.name))} tencerede kısık ateşte karıştırılarak koyulaşana kadar pişirilir.`, 10),
    step('Hamur merdaneyle yuvarlak açılır ve üzerine sos sürülür.', 5),
    step(`Üzerine ${joinNames(toppings.map((item) => item.name))} serpilir.`, 5),
    step(`Kürekle ${work.bake.temperature} derecede ısıtılmış taş fırına verilir ve ${work.bake.minutes} dakika pişirilir.`, work.bake.minutes),
  ]

  return {
    title: work.title,
    category: 'pizza',
    description: `Pizza atölyesinde hazırlandı. Üzerinde ${joinNames(toppings.map((item) => item.name))} var.`,
    servings: work.servings,
    totalMinutes: steps.reduce((sum, item) => sum + (item.minutes ?? 0), 0),
    difficulty: 'orta',
    imageUrl: '',
    ingredients: [...dough, ...sauce, ...toppings],
    steps,
    pizza: { toppings: work.toppings },
  }
}
