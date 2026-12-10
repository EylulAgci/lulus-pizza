import { Link } from 'react-router'
import { CATEGORIES } from '../data/categories'
import type { Recipe } from '../interfaces/recipe'
import RecipeCover from './RecipeCover'

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const category = CATEGORIES[recipe.category] ?? CATEGORIES.diger
  return (
    <Link
      to={`/tarif/${recipe.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-sm transition hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-tomato"
    >
      <RecipeCover recipe={recipe} className="aspect-[4/3] w-full transition duration-300 group-hover:scale-[1.03]" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${category.badge}`}>{category.label}</span>
        <h3 className="text-lg font-bold leading-snug">{recipe.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{recipe.description}</p>
        <div className="mt-auto flex gap-4 pt-2 text-sm text-muted">
          <span>{recipe.totalMinutes} dk</span>
          <span>{recipe.servings} kişilik</span>
        </div>
      </div>
    </Link>
  )
}
