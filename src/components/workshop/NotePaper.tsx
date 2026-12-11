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
}

const smallButton = 'grid h-6 w-6 shrink-0 place-items-center rounded-full text-base font-bold text-ink/70 hover:bg-ink/10 hover:text-ink'
const sectionTitle = 'border-b border-dashed border-ink/40 pb-1 text-[13px] font-bold tracking-[0.18em] uppercase text-ink'
const rowLine = 'border-b border-dotted border-ink/20 py-1 last:border-b-0'

/** Fişin alt ve üst kenarındaki yırtık, testere dişi kesik. */
const ZIGZAG =
  'conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / 14px 51% repeat-x, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 14px 51% repeat-x'
/** Kağıdın hafif kıvrılmış gibi görünmesi için kenarlarda gölge, ortasında ışık. */
const PAPER_LIGHT =
  'linear-gradient(100deg, rgba(60,45,30,0.08), transparent 18%, rgba(255,255,255,0.55) 48%, transparent 72%, rgba(60,45,30,0.1)), linear-gradient(to bottom, rgba(60,45,30,0.05), transparent 12%, transparent 88%, rgba(60,45,30,0.07))'

/** Sağdaki not kağıdı: eklenen her malzeme ve yapılan her iş buraya yazılır. */
export default function NotePaper({ dough, sauce, toppings, done, editable, onEdit, onRemove, onRemoveTopping }: Props) {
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
    // Market fişi gibi: ince termal kağıt, kenarları testere dişi, hafif kıvrık ve masanın üstüne gölge düşürüyor.
    <aside
      aria-label="Not kağıdı"
      className="relative text-ink [filter:drop-shadow(0_2px_2px_rgba(43,33,28,0.18))_drop-shadow(0_14px_18px_rgba(43,33,28,0.28))]"
      style={{ transform: 'perspective(1000px) rotateX(3deg) rotate(-0.8deg)' }}
    >
      {/* Fişi tutan kraft bant */}
      <span aria-hidden="true" className="absolute -top-2.5 left-1/2 z-10 h-7 w-24 -translate-x-1/2 rotate-2 rounded-sm bg-[#e2c792]/85 shadow-sm" />
      <div
        className="bg-[#fbfaf4] px-5 pt-7 pb-6 font-mono text-[14px]"
        style={{ backgroundImage: PAPER_LIGHT, mask: ZIGZAG, WebkitMask: ZIGZAG }}
      >
        <h2 className="text-center font-display text-3xl font-bold text-tomato">Tarifim</h2>
        <p className="mb-2 border-b border-dashed border-ink/40 pb-2 text-center text-[11px] tracking-[0.3em] text-ink/60 uppercase">Pizza atölyesi</p>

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
        {/* Fişin altı: barkod */}
        <div aria-hidden="true" className="mt-4 border-t border-dashed border-ink/40 pt-3">
          <div className="mx-auto h-9 w-4/5 bg-[repeating-linear-gradient(90deg,#2b211c_0_2px,transparent_2px_4px,#2b211c_4px_5px,transparent_5px_8px,#2b211c_8px_11px,transparent_11px_13px)] opacity-80" />
          <p className="mt-1 text-center text-[11px] tracking-[0.3em] text-ink/60 uppercase">Afiyet olsun</p>
        </div>
      </div>
    </aside>
  )
}
