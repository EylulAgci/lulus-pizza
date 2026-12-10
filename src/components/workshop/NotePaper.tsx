import { countToppings, DOUGH_INGREDIENTS, findTopping, formatAmount, SAUCE_INGREDIENTS, workshopImage } from '../../data/pizzaWorkshop'
import type { AddedIngredient, PlacedTopping, WorkshopIngredient } from '../../interfaces/workshop'

export type NoteSection = 'dough' | 'sauce'

interface Props {
  dough: AddedIngredient[]
  sauce: AddedIngredient[]
  toppings: PlacedTopping[]
  done: string[]
  /** Hangi bölüm değiştirilebilir (yalnızca o adımdayken). */
  editable?: NoteSection | 'toppings' | null
  onEdit?: (section: NoteSection, id: string) => void
  onRemove?: (section: NoteSection, id: string) => void
  onRemoveTopping?: (toppingId: string) => void
  /** Dar alanlar (fırın sahnesi) için daha küçük yazı ve sık satırlar. */
  compact?: boolean
}

const smallButton = 'grid h-6 w-6 shrink-0 place-items-center rounded-full text-base font-bold text-ink/70 hover:bg-ink/10 hover:text-ink'
const sectionTitle = 'border-b border-[#e6dac3] pb-1 font-sans text-[15px] font-extrabold uppercase tracking-wide text-ink'
const rowLine = 'border-b border-[#eee4d1] py-1 last:border-b-0'

/** Sağdaki not kağıdı: eklenen her malzeme ve yapılan her iş buraya yazılır. */
export default function NotePaper({ dough, sauce, toppings, done, editable, onEdit, onRemove, onRemoveTopping, compact = false }: Props) {
  const rows = (section: NoteSection, items: AddedIngredient[], definitions: WorkshopIngredient[]) =>
    items.map((item) => {
      const definition = definitions.find((d) => d.id === item.ingredientId)
      if (!definition) return null
      const amount = (
        <span className="whitespace-nowrap font-semibold">
          {formatAmount(item.amount)} {item.unit}
        </span>
      )
      return (
        <li key={item.ingredientId} className={`flex items-center gap-1 ${rowLine}`}>
          {editable === section ? (
            <>
              <button
                type="button"
                onClick={() => onEdit?.(section, item.ingredientId)}
                aria-label={`${definition.name} miktarını değiştir`}
                className="-mx-1 flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-1 text-left hover:bg-ink/5"
              >
                <span className="truncate">{definition.name}</span>
                {amount}
              </button>
              <button type="button" className={smallButton} onClick={() => onRemove?.(section, item.ingredientId)} aria-label={`${definition.name} malzemesini çıkar`}>
                ×
              </button>
            </>
          ) : (
            <span className="flex flex-1 items-center justify-between gap-2">
              <span>{definition.name}</span>
              {amount}
            </span>
          )}
        </li>
      )
    })

  const toppingRows = countToppings(toppings)
  // Peynirler pizzanın "üzeri" olarak, diğer malzemeler küçük resimleriyle "eklediğim malzemeler" altında yazılır.
  const cheeseRows = toppingRows.filter((row) => findTopping(row.id)?.melts)
  const extraRows = toppingRows.filter((row) => !findTopping(row.id)?.melts)
  const removeButton = (row: { id: string; name: string }) =>
    editable === 'toppings' && (
      <button type="button" className={smallButton} onClick={() => onRemoveTopping?.(row.id)} aria-label={`${row.name} katmanını kaldır`}>
        ×
      </button>
    )
  const empty = dough.length === 0 && sauce.length === 0 && toppingRows.length === 0

  return (
    <aside
      aria-label="Not kağıdı"
      className={`relative rounded-2xl bg-[#fdf8ee] text-ink shadow-[0_10px_28px_rgba(43,33,28,0.22)] ${
        compact ? 'px-4 pt-5 pb-3 text-[13px] leading-tight [&_h3]:text-[12px] [&_li]:py-0.5' : 'px-5 pt-7 pb-5 text-[15px]'
      }`}
    >
      {/* Kağıdı tutan kraft bant */}
      <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-1 rounded-sm bg-[#e2c792]/85 shadow-sm" />
      <h2 className={`mb-2 font-display font-bold text-tomato ${compact ? 'text-2xl' : 'text-3xl'}`}>Tarifim</h2>

      {empty && <p className="text-muted">Eklediğin malzemeler burada yazılacak.</p>}

      {dough.length > 0 && (
        <div className="mt-2.5">
          <h3 className={sectionTitle}>Hamur</h3>
          <ul>{rows('dough', dough, DOUGH_INGREDIENTS)}</ul>
        </div>
      )}
      {sauce.length > 0 && (
        <div className="mt-2.5">
          <h3 className={sectionTitle}>Sos</h3>
          <ul>{rows('sauce', sauce, SAUCE_INGREDIENTS)}</ul>
        </div>
      )}
      {cheeseRows.length > 0 && (
        <div className="mt-2.5">
          <h3 className={sectionTitle}>Üzeri</h3>
          <ul>
            {cheeseRows.map((row) => (
              <li key={row.id} className={`flex items-center justify-between gap-2 ${rowLine}`}>
                <span>{row.name}</span>
                <span className="flex items-center gap-1 whitespace-nowrap font-semibold">
                  {row.count} {row.unit}
                  {removeButton(row)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {extraRows.length > 0 && (
        <div className="mt-2.5">
          <h3 className={sectionTitle}>Eklediğim malzemeler</h3>
          <ul>
            {extraRows.map((row) => {
              const topping = findTopping(row.id)
              return (
                <li key={row.id} className={`flex items-center gap-2 ${rowLine}`}>
                  {topping && <img src={workshopImage(topping.image)} alt="" className="h-7 w-7 shrink-0 object-contain drop-shadow-sm" />}
                  <span className="flex-1">{row.name}</span>
                  <span className="flex items-center gap-1 whitespace-nowrap font-semibold">
                    {row.count} {row.unit}
                    {removeButton(row)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      {done.length > 0 && (
        <div className="mt-2.5">
          <h3 className={sectionTitle}>Yapılanlar</h3>
          <ul>
            {done.map((text) => (
              <li key={text} className={`flex items-center gap-2 ${rowLine}`}>
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-basil" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg>
                {text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}
