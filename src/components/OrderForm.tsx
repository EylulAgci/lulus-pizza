import { useEffect, useState, type FormEvent } from 'react'
import { BULK_DISCOUNT, discountRate, formatPrice, lineTotal } from '../data/pizzaWorkshop'
import type { Customer, OrderInput } from '../interfaces/order'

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
  /** `note`: çizgili bir not kağıdı gibi görünür, alanlar tek sütundur (pizza oluştururken teslimat adımında). */
  look?: 'card' | 'note'
  /** Gönderildikten sonra alanlar kilitlenir. */
  disabled?: boolean
  /** Sepetteki diğer pizzaların tutarı; düğmedeki toplama eklenir. */
  extraTotal?: number
  /** Adet sorulmaz (ör. birkaç pizzalık sepet ödenirken; adetler sepette seçilir). */
  hideQuantity?: boolean
  /** Alanlar her değiştiğinde haber verir; yazılanlar başka bir pizza tasarlanırken kaybolmasın diye saklanır. */
  onCustomerChange?: (customer: Customer) => void
}

type Field = 'name' | 'phone' | 'address'
type Errors = Partial<Record<Field, string>>

const MAX_QUANTITY = 10
const inputClass =
  'w-full rounded-xl border border-line bg-white px-3 py-2 outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato/20 aria-[invalid=true]:border-tomato'
const labelClass = 'mb-1 block text-sm font-semibold'
// Not kağıdında alanlar kutu değil, kağıdın çizgisi üstüne el yazısıyla yazılmış gibidir.
const noteInputClass =
  'w-full border-0 border-b-2 border-dashed border-ink/30 bg-transparent px-1 py-0.5 font-script text-[1.9rem] leading-tight font-bold text-ink outline-none transition placeholder:font-semibold placeholder:text-ink/35 focus:border-tomato aria-[invalid=true]:border-tomato'
const noteLabelClass = 'block text-sm font-extrabold tracking-wider text-ink/70 uppercase'
const NOTE_LINES =
  'repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(70,110,180,0.18) 31px, rgba(70,110,180,0.18) 32px)'
const stepButton = 'grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-lg font-bold transition hover:border-ink disabled:opacity-40'

/** Telefon numarasındaki rakamlar; boşluk, parantez ve tire yok sayılır. */
const phoneDigits = (value: string) => value.replace(/\D/g, '')

/** Sipariş verirken ve düzenlerken kullanılan teslimat formu. */
export default function OrderForm({ initial, unitPrice, submitLabel, onSubmit, onCancel, cancelLabel = 'Vazgeç', onQuantityChange, look = 'card', disabled = false, extraTotal = 0, hideQuantity = false, onCustomerChange }: Props) {
  const paper = look === 'note'
  const inputCls = paper ? noteInputClass : inputClass
  const labelCls = paper ? noteLabelClass : labelClass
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
  useEffect(() => {
    onCustomerChange?.({ name, phone, address, note })
    // Yalnızca alanlar değişince haber verilir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, phone, address, note])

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
    <form
      noValidate
      onSubmit={handleSubmit}
      className={
        paper
          ? 'relative -rotate-1 space-y-4 bg-[#fdf7dc] px-7 pt-10 pb-6 shadow-[0_2px_3px_rgba(0,0,0,0.18),0_14px_24px_rgba(0,0,0,0.28)]'
          : 'space-y-4 rounded-3xl border border-line bg-paper p-5 shadow-lg'
      }
      style={paper ? { backgroundImage: NOTE_LINES } : undefined}
    >
      {paper && (
        <>
          {/* Kağıdı tezgaha tutturan bant ve el yazısıyla başlık */}
          <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 bg-[#e2c792]/85 shadow-sm" />
          <p className="-mt-3 text-center font-script text-5xl font-bold text-tomato">Adres notu</p>
        </>
      )}
      <fieldset disabled={disabled} className="m-0 min-w-0 space-y-4 border-0 p-0">
      {!hideQuantity && (
      <div className="flex items-center justify-between gap-3">
        <span className={paper ? noteLabelClass : 'text-sm font-semibold'} id="order-quantity-label">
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
      )}
      {!paper && !hideQuantity && (
      <p className={`-mt-2 text-sm ${discountRate(quantity) > 0 ? 'font-semibold text-basil' : 'text-ink/60'}`}>
        {discountRate(quantity) > 0
          ? `%${BULK_DISCOUNT.rate * 100} toplu sipariş indirimi uygulandı.`
          : `${BULK_DISCOUNT.minQuantity} ve üzeri pizzada %${BULK_DISCOUNT.rate * 100} indirim.`}
      </p>
      )}

      <div className={paper ? 'space-y-3' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor="order-name" className={labelCls}>
            Ad soyad
          </label>
          <input {...fieldProps('name')} value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} className={inputCls} />
          {error('name')}
        </div>
        <div>
          <label htmlFor="order-phone" className={labelCls}>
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
            className={inputCls}
          />
          {error('phone')}
        </div>
      </div>
      <div>
        <label htmlFor="order-address" className={labelCls}>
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
          className={`${inputCls} resize-none`}
        />
        {error('address')}
      </div>
      <div>
        <label htmlFor="order-note" className={labelCls}>
          Not <span className="font-normal text-muted">(isteğe bağlı)</span>
        </label>
        <input
          id="order-note"
          value={note}
          maxLength={120}
          placeholder="Ör. zile basmayın, kapıya bırakın"
          onChange={(e) => setNote(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-full border border-line px-5 py-3 font-semibold transition hover:border-ink">
            {cancelLabel}
          </button>
        )}
        <button
          type="submit"
          className={`rounded-full bg-tomato font-semibold text-white shadow-sm transition hover:bg-tomato-dark ${paper ? 'w-full px-6 py-3.5 text-lg' : 'px-6 py-3'}`}
        >
          {submitLabel} · {formatPrice(lineTotal(unitPrice, quantity) + extraTotal)}
        </button>
      </div>
      </fieldset>
    </form>
  )
}
