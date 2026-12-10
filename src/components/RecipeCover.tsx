import { useState } from 'react'
import { CATEGORIES } from '../data/categories'
import type { Recipe } from '../interfaces/recipe'
import PizzaPreview from './workshop/PizzaPreview'

interface Props {
  recipe: Pick<Recipe, 'title' | 'category' | 'imageUrl' | 'pizza'>
  className?: string
}

/** Tarif görseli; görsel yoksa veya açılamazsa kategori renginde bir kapak gösterir. */
export default function RecipeCover({ recipe, className = '' }: Props) {
  const [failed, setFailed] = useState(false)
  const category = CATEGORIES[recipe.category] ?? CATEGORIES.diger

  // Atölyede hazırlanan pizza, kendi malzemeleriyle çizilir.
  if (recipe.pizza && !recipe.imageUrl) {
    return (
      <div className={`grid place-items-center bg-[#efe3cf] ${className}`} role="img" aria-label={recipe.title}>
        <PizzaPreview build={recipe.pizza} baked className="h-[88%] max-h-full" />
      </div>
    )
  }

  if (recipe.imageUrl && !failed) {
    return (
      <img
        src={recipe.imageUrl}
        alt={recipe.title}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    )
  }

  return (
    <div className={`grid place-items-center bg-gradient-to-br ${category.cover} ${className}`} role="img" aria-label={recipe.title}>
      <span className="px-4 text-center font-display text-2xl font-bold text-ink/70">{recipe.title}</span>
    </div>
  )
}
