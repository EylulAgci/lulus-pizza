import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import RecipeCover from '../components/RecipeCover'
import { useToast } from '../context/toastContext'
import { CATEGORIES, DIFFICULTIES } from '../data/categories'
import type { Ingredient } from '../interfaces/recipe'
import { deleteRecipe, getRecipe } from '../services/recipeStorage'
import NotFoundPage from './NotFoundPage'

const formatAmount = (amount: number | null) => (amount === null ? '' : amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 }))

/** Malzemeleri bölümlerine göre gruplar; bölümsüz olanlar en üstte durur. */
function groupIngredients(items: Ingredient[]): [string, Ingredient[]][] {
  const groups = new Map<string, Ingredient[]>()
  for (const item of items) {
    const key = item.group || ''
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups.entries()].sort(([a], [b]) => (a === '' ? -1 : b === '' ? 1 : 0))
}

export default function RecipeDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [recipe] = useState(() => getRecipe(id))
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!recipe) return <NotFoundPage message="Aradığın tarif bulunamadı. Silinmiş olabilir." />

  const category = CATEGORIES[recipe.category] ?? CATEGORIES.diger

  function handleDelete() {
    deleteRecipe(recipe!.id)
    setConfirmOpen(false)
    showToast(`"${recipe!.title}" silindi`)
    navigate('/')
  }

  return (
    <article className="space-y-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        ← Tariflere dön
      </Link>

      <header className="grid gap-6 overflow-hidden rounded-[2rem] border border-line bg-paper md:grid-cols-2">
        <RecipeCover recipe={recipe} className="aspect-[4/3] h-full w-full md:aspect-auto md:min-h-80" />
        <div className="flex flex-col gap-4 p-6 md:py-8 md:pr-8 md:pl-2">
          <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${category.badge}`}>{category.label}</span>
          <h1 className="text-4xl font-bold leading-tight">{recipe.title}</h1>
          {recipe.description && <p className="text-lg text-muted">{recipe.description}</p>}
          <dl className="mt-auto grid grid-cols-3 gap-3 text-center">
            {[
              ['Süre', `${recipe.totalMinutes} dk`],
              ['Porsiyon', `${recipe.servings} kişi`],
              ['Zorluk', DIFFICULTIES[recipe.difficulty] ?? recipe.difficulty],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-cream px-2 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-1 font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            <Link to={`/tarif/${recipe.id}/duzenle`} className="rounded-full bg-ink px-5 py-2.5 font-semibold text-cream hover:bg-ink/85">
              Düzenle
            </Link>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="rounded-full border border-tomato px-5 py-2.5 font-semibold text-tomato hover:bg-tomato hover:text-white"
            >
              Sil
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <section className="h-fit rounded-3xl border border-line bg-paper p-6 lg:sticky lg:top-24">
          <h2 className="text-2xl font-bold">Malzemeler</h2>
          <div className="mt-4 space-y-5">
            {groupIngredients(recipe.ingredients).map(([group, items]) => (
              <div key={group || 'genel'}>
                {group && <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-tomato">{group}</h3>}
                <ul className="divide-y divide-line">
                  {items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 py-2">
                      <span>{item.name}</span>
                      <span className="shrink-0 text-right font-semibold">
                        {formatAmount(item.amount)} {item.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-paper p-6">
          <h2 className="text-2xl font-bold">Yapılışı</h2>
          <ol className="mt-4 space-y-4">
            {recipe.steps.map((step, index) => (
              <li key={step.id} className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tomato font-bold text-white">{index + 1}</span>
                <div className="pt-1.5">
                  <p className="leading-relaxed">{step.text}</p>
                  {step.minutes !== null && <p className="mt-1 text-sm font-medium text-muted">Yaklaşık {step.minutes} dakika</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Tarifi sil"
        message={`"${recipe.title}" tarifini silmek istediğine emin misin? Bu işlem geri alınamaz.`}
        confirmLabel="Evet, sil"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  )
}
