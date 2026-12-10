import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import RecipeCard from '../components/RecipeCard'
import { CATEGORIES, CATEGORY_KEYS } from '../data/categories'
import type { RecipeCategory } from '../interfaces/recipe'
import { getRecipes, restoreSamples } from '../services/recipeStorage'
import { useToast } from '../context/toastContext'

/** Türkçe harfleri de doğru küçülterek arama yapar ("Çorba" ile "çorba" eşleşir). */
const normalize = (text: string) => text.toLocaleLowerCase('tr').trim()

export default function RecipesPage() {
  const { showToast } = useToast()
  const [recipes, setRecipes] = useState(getRecipes)
  const [params, setParams] = useSearchParams()
  const query = params.get('ara') ?? ''
  const selected = (params.get('kategori') ?? '') as RecipeCategory | ''

  const setParam = (key: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const filtered = useMemo(() => {
    const term = normalize(query)
    return recipes.filter((recipe) => {
      if (selected && recipe.category !== selected) return false
      if (!term) return true
      return (
        normalize(recipe.title).includes(term) ||
        normalize(recipe.description).includes(term) ||
        recipe.ingredients.some((item) => normalize(item.name).includes(term))
      )
    })
  }, [recipes, query, selected])

  const counts = useMemo(() => {
    const result: Partial<Record<RecipeCategory, number>> = {}
    for (const recipe of recipes) result[recipe.category] = (result[recipe.category] ?? 0) + 1
    return result
  }, [recipes])

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
      active ? 'border-ink bg-ink text-cream' : 'border-line bg-paper hover:border-ink'
    }`

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-6 rounded-[2rem] bg-tomato px-6 py-10 text-cream sm:px-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-cream/80">Recipe Website</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">Bugün mutfakta ne pişiyor?</h1>
          <p className="mt-3 text-cream/90">Sevdiğin tarifleri kaydet, düzenle ve istediğin an bul.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/atolye/pizza" className="w-fit rounded-full bg-cream px-6 py-3 font-semibold text-tomato shadow-sm hover:bg-white">
            Atölyede pizza yap
          </Link>
          <Link to="/tarif/yeni" className="w-fit rounded-full border border-cream/60 px-6 py-3 font-semibold text-cream hover:bg-cream/10">
            + Yeni tarif ekle
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <label htmlFor="search" className="sr-only">
          Tariflerde ara
        </label>
        <input
          id="search"
          type="search"
          value={query}
          onChange={(e) => setParam('ara', e.target.value)}
          placeholder="Tarif adı veya malzeme ara (ör. mantar)"
          className="w-full rounded-full border border-line bg-paper px-5 py-3 outline-none focus:border-tomato focus:ring-2 focus:ring-tomato/20"
        />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Kategoriye göre filtrele">
          <button type="button" className={chip(selected === '')} onClick={() => setParam('kategori', '')} aria-pressed={selected === ''}>
            Tümü <span className="opacity-60">{recipes.length}</span>
          </button>
          {CATEGORY_KEYS.filter((key) => counts[key]).map((key) => (
            <button
              key={key}
              type="button"
              className={chip(selected === key)}
              onClick={() => setParam('kategori', selected === key ? '' : key)}
              aria-pressed={selected === key}
            >
              {CATEGORIES[key].label} <span className="opacity-60">{counts[key]}</span>
            </button>
          ))}
        </div>
      </section>

      {recipes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper px-6 py-14 text-center">
          <h2 className="text-2xl font-bold">Defterin şimdilik boş</h2>
          <p className="mt-2 text-muted">İlk tarifini ekleyebilir veya örnek tarifleri geri getirebilirsin.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/tarif/yeni" className="rounded-full bg-tomato px-5 py-3 font-semibold text-white hover:bg-tomato-dark">
              İlk tarifini ekle
            </Link>
            <button
              type="button"
              onClick={() => {
                restoreSamples()
                setRecipes(getRecipes())
                showToast('Örnek tarifler eklendi')
              }}
              className="rounded-full border border-line px-5 py-3 font-semibold hover:border-ink"
            >
              Örnek tarifleri getir
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper px-6 py-14 text-center">
          <h2 className="text-2xl font-bold">Sonuç bulunamadı</h2>
          <p className="mt-2 text-muted">Farklı bir kelime deneyin veya filtreyi temizleyin.</p>
          <button type="button" onClick={() => setParams({}, { replace: true })} className="mt-6 rounded-full border border-line px-5 py-3 font-semibold hover:border-ink">
            Filtreyi temizle
          </button>
        </div>
      ) : (
        <section aria-label="Tarifler" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </section>
      )}
    </div>
  )
}
