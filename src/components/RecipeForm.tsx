import { useState, type FormEvent } from 'react'
import { CATEGORIES, CATEGORY_KEYS, DIFFICULTIES, UNITS } from '../data/categories'
import type { Difficulty, RecipeCategory, RecipeInput } from '../interfaces/recipe'
import { newItemId } from '../services/recipeStorage'

interface IngredientRow {
  id: string
  name: string
  amount: string
  unit: string
  group: string
}

interface StepRow {
  id: string
  text: string
  minutes: string
}

interface Props {
  initial?: RecipeInput
  submitLabel: string
  onSubmit: (input: RecipeInput) => void
  onCancel: () => void
}

type Errors = Partial<Record<'title' | 'servings' | 'totalMinutes' | 'imageUrl' | 'ingredients' | 'steps', string>>

const emptyIngredient = (): IngredientRow => ({ id: newItemId(), name: '', amount: '', unit: 'adet', group: '' })
const emptyStep = (): StepRow => ({ id: newItemId(), text: '', minutes: '' })

const inputClass =
  'w-full rounded-xl border border-line bg-white px-3 py-2 outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato/20'
const labelClass = 'mb-1 block text-sm font-semibold'

/** "1,5" veya "1.5" gibi sayıları çevirir; boş ya da geçersizse null döner. */
function parseNumber(value: string): number | null {
  const normalized = value.trim().replace(',', '.')
  if (normalized === '') return null
  const number = Number(normalized)
  return Number.isFinite(number) ? number : null
}

function isValidImageUrl(value: string): boolean {
  if (value === '' || value.startsWith('/')) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export default function RecipeForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [category, setCategory] = useState<RecipeCategory>(initial?.category ?? 'pizza')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [servings, setServings] = useState(String(initial?.servings ?? 2))
  const [totalMinutes, setTotalMinutes] = useState(String(initial?.totalMinutes ?? 30))
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'kolay')
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    initial?.ingredients.length
      ? initial.ingredients.map((item) => ({ ...item, amount: item.amount === null ? '' : String(item.amount) }))
      : [emptyIngredient()],
  )
  const [steps, setSteps] = useState<StepRow[]>(
    initial?.steps.length
      ? initial.steps.map((step) => ({ ...step, minutes: step.minutes === null ? '' : String(step.minutes) }))
      : [emptyStep()],
  )
  const [errors, setErrors] = useState<Errors>({})

  const updateIngredient = (id: string, field: keyof IngredientRow, value: string) =>
    setIngredients((rows) => rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)))
  const updateStep = (id: string, field: keyof StepRow, value: string) =>
    setSteps((rows) => rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)))

  function validate(): Errors {
    const next: Errors = {}
    if (title.trim() === '') next.title = 'Tarif adı boş bırakılamaz.'
    else if (title.trim().length > 80) next.title = 'Tarif adı en fazla 80 karakter olabilir.'

    const servingsNumber = parseNumber(servings)
    if (servingsNumber === null || !Number.isInteger(servingsNumber) || servingsNumber < 1 || servingsNumber > 50)
      next.servings = 'Porsiyon 1 ile 50 arasında bir tam sayı olmalıdır.'

    const minutesNumber = parseNumber(totalMinutes)
    if (minutesNumber === null || !Number.isInteger(minutesNumber) || minutesNumber < 1 || minutesNumber > 1440)
      next.totalMinutes = 'Süre 1 ile 1440 dakika arasında olmalıdır.'

    if (!isValidImageUrl(imageUrl.trim())) next.imageUrl = 'Görsel adresi https:// ile başlamalıdır.'

    const filledIngredients = ingredients.filter((row) => row.name.trim() !== '')
    if (filledIngredients.length === 0) next.ingredients = 'En az bir malzeme ekleyin.'
    else if (filledIngredients.some((row) => row.amount.trim() !== '' && (parseNumber(row.amount) ?? -1) <= 0))
      next.ingredients = 'Malzeme miktarları sıfırdan büyük bir sayı olmalı veya boş bırakılmalıdır.'

    const filledSteps = steps.filter((row) => row.text.trim() !== '')
    if (filledSteps.length === 0) next.steps = 'En az bir adım yazın.'
    else if (filledSteps.some((row) => row.minutes.trim() !== '' && (parseNumber(row.minutes) ?? -1) <= 0))
      next.steps = 'Adım süreleri sıfırdan büyük olmalı veya boş bırakılmalıdır.'

    return next
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.querySelector('[data-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    onSubmit({
      title: title.trim(),
      category,
      description: description.trim(),
      servings: Number(parseNumber(servings)),
      totalMinutes: Number(parseNumber(totalMinutes)),
      difficulty,
      imageUrl: imageUrl.trim(),
      ingredients: ingredients
        .filter((row) => row.name.trim() !== '')
        .map((row) => ({ id: row.id, name: row.name.trim(), amount: parseNumber(row.amount), unit: row.unit, group: row.group.trim() })),
      steps: steps
        .filter((row) => row.text.trim() !== '')
        .map((row) => ({ id: row.id, text: row.text.trim(), minutes: parseNumber(row.minutes) })),
    })
  }

  const error = (key: keyof Errors) =>
    errors[key] ? (
      <p data-error className="mt-1 text-sm font-medium text-tomato">
        {errors[key]}
      </p>
    ) : null

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <section className="space-y-4 rounded-3xl border border-line bg-paper p-5 sm:p-6">
        <h2 className="text-xl font-bold">Genel bilgiler</h2>
        <div>
          <label htmlFor="title" className={labelClass}>
            Tarif adı <span className="text-tomato">*</span>
          </label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Örn. Margarita Pizza" />
          {error('title')}
        </div>
        <div>
          <label htmlFor="description" className={labelClass}>
            Kısa açıklama
          </label>
          <textarea
            id="description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
            placeholder="Tarifi bir iki cümleyle anlatın"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="category" className={labelClass}>
              Kategori
            </label>
            <select id="category" value={category} onChange={(e) => setCategory(e.target.value as RecipeCategory)} className={inputClass}>
              {CATEGORY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORIES[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="difficulty" className={labelClass}>
              Zorluk
            </label>
            <select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className={inputClass}>
              {Object.entries(DIFFICULTIES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="servings" className={labelClass}>
              Porsiyon (kişi)
            </label>
            <input id="servings" inputMode="numeric" value={servings} onChange={(e) => setServings(e.target.value)} className={inputClass} />
            {error('servings')}
          </div>
          <div>
            <label htmlFor="totalMinutes" className={labelClass}>
              Toplam süre (dk)
            </label>
            <input id="totalMinutes" inputMode="numeric" value={totalMinutes} onChange={(e) => setTotalMinutes(e.target.value)} className={inputClass} />
            {error('totalMinutes')}
          </div>
        </div>
        <div>
          <label htmlFor="imageUrl" className={labelClass}>
            Görsel adresi
          </label>
          <input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputClass} placeholder="https://..." />
          <p className="mt-1 text-sm text-muted">Boş bırakırsanız kategori renginde bir kapak gösterilir.</p>
          {error('imageUrl')}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-line bg-paper p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-bold">Malzemeler</h2>
          <p className="text-sm text-muted">Bölüm alanı isteğe bağlıdır; örneğin "Hamur" veya "Sos" yazarak malzemeleri gruplayabilirsiniz.</p>
        </div>
        <datalist id="group-options">
          <option value="Hamur" />
          <option value="Sos" />
          <option value="Üzeri" />
          <option value="Servis" />
        </datalist>
        <ul className="space-y-3">
          {ingredients.map((row, index) => (
            <li key={row.id} className="grid grid-cols-6 gap-2 rounded-2xl bg-cream p-3 sm:grid-cols-12 sm:items-center">
              <input
                aria-label={`${index + 1}. malzeme adı`}
                value={row.name}
                onChange={(e) => updateIngredient(row.id, 'name', e.target.value)}
                className={`${inputClass} col-span-6 sm:col-span-4`}
                placeholder="Malzeme"
              />
              <input
                aria-label={`${index + 1}. malzeme miktarı`}
                inputMode="decimal"
                value={row.amount}
                onChange={(e) => updateIngredient(row.id, 'amount', e.target.value)}
                className={`${inputClass} col-span-2 sm:col-span-2`}
                placeholder="Miktar"
              />
              <select
                aria-label={`${index + 1}. malzeme birimi`}
                value={row.unit}
                onChange={(e) => updateIngredient(row.id, 'unit', e.target.value)}
                className={`${inputClass} col-span-4 sm:col-span-2`}
              >
                {(UNITS.includes(row.unit) ? UNITS : [row.unit, ...UNITS]).map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <input
                aria-label={`${index + 1}. malzemenin bölümü`}
                list="group-options"
                value={row.group}
                onChange={(e) => updateIngredient(row.id, 'group', e.target.value)}
                className={`${inputClass} col-span-4 sm:col-span-3`}
                placeholder="Bölüm"
              />
              <button
                type="button"
                onClick={() => setIngredients((rows) => (rows.length > 1 ? rows.filter((r) => r.id !== row.id) : [emptyIngredient()]))}
                className="col-span-2 rounded-xl px-2 py-2 text-sm font-medium text-muted hover:bg-line hover:text-tomato sm:col-span-1"
                aria-label={`${index + 1}. malzemeyi kaldır`}
              >
                Kaldır
              </button>
            </li>
          ))}
        </ul>
        {error('ingredients')}
        <button
          type="button"
          onClick={() => setIngredients((rows) => [...rows, emptyIngredient()])}
          className="rounded-full border border-dashed border-tomato px-4 py-2 text-sm font-semibold text-tomato hover:bg-tomato/5"
        >
          + Malzeme ekle
        </button>
      </section>

      <section className="space-y-4 rounded-3xl border border-line bg-paper p-5 sm:p-6">
        <h2 className="text-xl font-bold">Yapılışı</h2>
        <ol className="space-y-3">
          {steps.map((row, index) => (
            <li key={row.id} className="flex gap-3 rounded-2xl bg-cream p-3">
              <span className="mt-2 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-tomato text-sm font-bold text-white">{index + 1}</span>
              <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_8rem_auto] sm:items-start">
                <textarea
                  aria-label={`${index + 1}. adım`}
                  rows={2}
                  value={row.text}
                  onChange={(e) => updateStep(row.id, 'text', e.target.value)}
                  className={inputClass}
                  placeholder="Bu adımda ne yapılıyor?"
                />
                <input
                  aria-label={`${index + 1}. adımın süresi (dakika)`}
                  inputMode="numeric"
                  value={row.minutes}
                  onChange={(e) => updateStep(row.id, 'minutes', e.target.value)}
                  className={inputClass}
                  placeholder="Süre (dk)"
                />
                <button
                  type="button"
                  onClick={() => setSteps((rows) => (rows.length > 1 ? rows.filter((r) => r.id !== row.id) : [emptyStep()]))}
                  className="rounded-xl px-2 py-2 text-sm font-medium text-muted hover:bg-line hover:text-tomato"
                  aria-label={`${index + 1}. adımı kaldır`}
                >
                  Kaldır
                </button>
              </div>
            </li>
          ))}
        </ol>
        {error('steps')}
        <button
          type="button"
          onClick={() => setSteps((rows) => [...rows, emptyStep()])}
          className="rounded-full border border-dashed border-tomato px-4 py-2 text-sm font-semibold text-tomato hover:bg-tomato/5"
        >
          + Adım ekle
        </button>
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onCancel} className="rounded-full px-5 py-3 font-semibold hover:bg-line">
          Vazgeç
        </button>
        <button type="submit" className="rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-sm hover:bg-tomato-dark">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
