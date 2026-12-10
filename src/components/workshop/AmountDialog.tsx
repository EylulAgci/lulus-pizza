import { useEffect, useRef, useState } from 'react'
import { workshopImage } from '../../data/pizzaWorkshop'
import type { WorkshopIngredient } from '../../interfaces/workshop'

interface Props {
  /** Açık değilse null. */
  ingredient: WorkshopIngredient | null
  initial: { amount: number; unit: string } | null
  /** Malzeme zaten eklendiyse pencere "Güncelle" der. */
  editing: boolean
  onConfirm: (amount: number, unit: string) => void
  onCancel: () => void
}

const MAX_AMOUNT = 10000

/** Miksere/tencereye eklenen malzemenin miktarını ve birimini sorar. */
export default function AmountDialog({ ingredient, initial, editing, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [amount, setAmount] = useState('')
  const [unit, setUnit] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (ingredient && !dialog.open) {
      setAmount(String(initial?.amount ?? ingredient.amount).replace('.', ','))
      setUnit(initial?.unit ?? ingredient.units[0])
      setError('')
      dialog.showModal()
      inputRef.current?.select()
    }
    if (!ingredient && dialog.open) dialog.close()
  }, [ingredient, initial])

  function submit() {
    const value = Number(amount.trim().replace(',', '.'))
    if (!amount.trim() || !Number.isFinite(value) || value <= 0) {
      setError('Sıfırdan büyük bir sayı yaz.')
      return
    }
    if (value > MAX_AMOUNT) {
      setError(`En fazla ${MAX_AMOUNT.toLocaleString('tr-TR')} yazabilirsin.`)
      return
    }
    onConfirm(Math.round(value * 100) / 100, unit)
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="amount-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      className="m-auto w-[min(92vw,22rem)] animate-[pop-in_0.18s_ease-out] rounded-3xl bg-paper p-0 text-ink shadow-xl backdrop:bg-ink/40"
    >
      {ingredient && (
        <form
          className="p-6"
          // Tarayıcının Enter ile kendiliğinden gönderme davranışı kapatılır: malzemeye klavyeyle
          // Enter basıp pencereyi açan tuş, pencereyi hemen göndermesin. Gönderme yalnızca kutuda
          // Enter'a basınca veya düğmeye tıklayınca olur.
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="flex items-center gap-3">
            <img src={workshopImage(ingredient.image)} alt="" className="h-14 w-14 object-contain" />
            <div>
              <p className="text-sm text-muted">Ne kadar eklensin?</p>
              <h2 id="amount-title" className="text-xl font-bold">
                {ingredient.name}
              </h2>
            </div>
          </div>

          <label htmlFor="amount-value" className="mt-5 mb-1 block text-sm font-semibold">
            Miktar
          </label>
          <input
            ref={inputRef}
            id="amount-value"
            inputMode="decimal"
            value={amount}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                submit()
              }
            }}
            onChange={(event) => {
              setAmount(event.target.value)
              setError('')
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'amount-error' : undefined}
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-lg outline-none focus:border-tomato focus:ring-2 focus:ring-tomato/20"
          />
          {error && (
            <p id="amount-error" className="mt-1 text-sm text-tomato">
              {error}
            </p>
          )}

          {ingredient.units.length > 1 && (
            <fieldset className="mt-4">
              <legend className="mb-1 text-sm font-semibold">Birim</legend>
              <div className="flex flex-wrap gap-2">
                {ingredient.units.map((option) => (
                  <label
                    key={option}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-tomato/40 ${
                      unit === option ? 'border-tomato bg-tomato text-white' : 'border-line bg-white hover:border-ink'
                    }`}
                  >
                    <input type="radio" name="amount-unit" value={option} checked={unit === option} onChange={() => setUnit(option)} className="sr-only" />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {ingredient.units.length === 1 && <p className="mt-2 text-sm text-muted">Birim: {ingredient.units[0]}</p>}

          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 font-medium hover:bg-line">
              Vazgeç
            </button>
            <button type="button" onClick={submit} className="rounded-full bg-tomato px-5 py-2 font-semibold text-white hover:bg-tomato-dark">
              {editing ? 'Güncelle' : 'Ekle'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
