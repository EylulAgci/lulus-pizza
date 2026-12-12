import { useState, type FormEvent } from 'react'
import { BULK_DISCOUNT, discountRate, formatPrice, lineTotal } from '../data/pizzaWorkshop'
import type { OrderInput } from '../interfaces/order'

interface Props {
  initial?: OrderInput
  /** Bir pizzanın fiyatı; adetle çarpılıp düğmede toplam olarak yazar. */
  unitPrice: number
  submitLabel: string
  onSubmit: (input: OrderInput) => void
  onCancel?: () => void
  cancelLabel?: string
  /** Adet değiştikçe haber verir (ör. yandaki fiş güncellensin diye). */
  onQuantityChange?: (quantity: number) => void
}

type Field = 'name' | 'phone' | 'address'
type Errors = Partial<Record<Field, string>>

const MAX_QUANTITY = 10
const inputClass =
  'w-full rounded-xl border border-line bg-white px-3 py-2 outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato/20 aria-[invalid=true]:border-tomato'
const labelClass = 'mb-1 block text-sm font-semibold'
const stepButton = 'grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-lg font-bold transition hover:border-ink disabled:opacity-40'

/** Telefon numarasındaki rakamlar; boşluk, parantez ve tire yok sayılır. */
const phoneDigits = (value: string) => value.replace(/\D/g, '')

/** Sipariş verirken ve düzenlerken kullanılan teslimat formu. */
export default function OrderForm({ initial, unitPrice, submitLabel, onSubmit, onCancel, cancelLabel = 'Vazgeç', onQuantityChange }: Props) {
  const [quantity, setQuantityState] = useState(initial?.quantity ?? 1)
  const setQuantity = (update: (current: number) => number) => {
    const next = update(quantity)
    setQuantityState(next)
    onQuantityChange?.(next)
  }
  const [name, setName] = useState(initial?.customer.name ?? '')
  const [phone, setPhone] = useState(initial?.customer.phone ?? '')
  const [address, setAddress] = useState(initial?.customer.address ?? '')
  const [note, setNote] = useState(initial?.customer.note ?? '')
  const [errors, setErrors] = useState<Errors>({})

  function validate(): Errors {
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Adını yaz.'
    const digits = phoneDigits(phone)
    if (digits.length < 10 || digits.length > 12) next.phone = 'Geçerli bir telefon numarası yaz (ör. 0532 123 45 67).'
    if (address.trim().length < 10) next.address = 'Adresi biraz daha ayrıntılı yaz (mahalle, sokak, numara).'
    return next
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(`order-${Object.keys(found)[0]}`)?.focus()
      return
    }
    onSubmit({ quantity, customer: { name: name.trim(), phone: phone.trim(), address: address.trim(), note: note.trim() } })
  }

  const error = (field: Field) =>
    errors[field] && (
      <p id={`order-${field}-error`} className="mt-1 text-sm text-tomato">
        {errors[field]}
      </p>
    )
  const fieldProps = (field: Field) => ({
    id: `order-${field}`,
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `order-${field}-error` : undefined,
  })

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-line bg-paper p-5 shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold" id="order-quantity-label">
          Kaç adet?
        </span>
        <div className="flex items-center gap-3" role="group" aria-labelledby="order-quantity-label">
          <button type="button" className={stepButton} onClick={() => setQuantity((q) => q - 1)} disabled={quantity <= 1} aria-label="Bir azalt">
            −
          </button>
          <output aria-live="polite" className="w-6 text-center text-lg font-bold">
            {quantity}
          </output>
          <button type="button" className={stepButton} onClick={() => setQuantity((q) => q + 1)} disabled={quantity >= MAX_QUANTITY} aria-label="Bir artır">
            +
          </button>
        </div>
      </div>
      <p className={`-mt-2 text-sm ${discountRate(quantity) > 0 ? 'font-semibold text-basil' : 'text-ink/60'}`}>
        {discountRate(quantity) > 0
          ? `%${BULK_DISCOUNT.rate * 100} toplu sipariş indirimi uygulandı.`
          : `${BULK_DISCOUNT.minQuantity} ve üzeri pizzada %${BULK_DISCOUNT.rate * 100} indirim.`}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="order-name" className={labelClass}>
            Ad soyad
          </label>
          <input {...fieldProps('name')} value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} className={inputClass} />
          {error('name')}
        </div>
        <div>
          <label htmlFor="order-phone" className={labelClass}>
            Telefon
          </label>
          <input
            {...fieldProps('phone')}
            type="tel"
            inputMode="tel"
            value={phone}
            maxLength={20}
            autoComplete="tel"
            placeholder="0532 123 45 67"
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
          {error('phone')}
        </div>
      </div>
      <div>
        <label htmlFor="order-address" className={labelClass}>
          Adres
        </label>
        <textarea
          {...fieldProps('address')}
          value={address}
          rows={2}
          maxLength={200}
          autoComplete="street-address"
          placeholder="Mahalle, sokak, bina ve daire numarası"
          onChange={(e) => setAddress(e.target.value)}
          className={`${inputClass} resize-none`}
        />
        {error('address')}
      </div>
      <div>
        <label htmlFor="order-note" className={labelClass}>
          Not <span className="font-normal text-muted">(isteğe bağlı)</span>
        </label>
        <input
          id="order-note"
          value={note}
          maxLength={120}
          placeholder="Ör. zile basmayın, kapıya bırakın"
          onChange={(e) => setNote(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-full border border-line px-5 py-3 font-semibold transition hover:border-ink">
            {cancelLabel}
          </button>
        )}
        <button type="submit" className="rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-tomato-dark">
          {submitLabel} · {formatPrice(lineTotal(unitPrice, quantity))}
        </button>
      </div>
    </form>
  )
}
