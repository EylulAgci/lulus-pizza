import { countToppings, DOUGH_INGREDIENTS, formatAmount, SAUCE_INGREDIENTS } from '../../data/pizzaWorkshop'
import type { AddedIngredient, PlacedTopping, WorkshopIngredient } from '../../interfaces/workshop'

export type NoteSection = 'dough' | 'sauce'

interface Props {
  dough: AddedIngredient[]
  sauce: AddedIngredient[]
  toppings: PlacedTopping[]
  done: string[]
  /** Hangi bölümün miktarları değiştirilebilir (yalnızca o adımdayken). */
  editable?: NoteSection | 'toppings' | null
  onChangeAmount?: (section: NoteSection, id: string, direction: 1 | -1) => void
  onRemove?: (section: NoteSection, id: string) => void
  onRemoveTopping?: (toppingId: string) => void
}

const smallButton = 'grid h-6 w-6 place-items-center rounded-full text-sm font-bold text-muted hover:bg-ink/10 hover:text-ink'

/** Sağdaki not kağıdı: eklenen her malzeme ve yapılan her iş buraya yazılır. */
export default function NotePaper({ dough, sauce, toppings, done, editable, onChangeAmount, onRemove, onRemoveTopping }: Props) {
  const rows = (section: NoteSection, items: AddedIngredient[], definitions: WorkshopIngredient[]) =>
    items.map((item) => {
      const definition = definitions.find((d) => d.id === item.ingredientId)
      if (!definition) return null
      const canEdit = editable === section
      return (
        <li key={item.ingredientId} className="flex items-center justify-between gap-2 py-0.5">
          <span>{definition.name}</span>
          <span className="flex items-center gap-1 whitespace-nowrap font-semibold">
            {canEdit && (
              <button type="button" className={smallButton} onClick={() => onChangeAmount?.(section, item.ingredientId, -1)} aria-label={`${definition.name} miktarını azalt`}>
                −
              </button>
            )}
            {formatAmount(item.amount)} {definition.unit}
            {canEdit && (
              <>
                <button type="button" className={smallButton} onClick={() => onChangeAmount?.(section, item.ingredientId, 1)} aria-label={`${definition.name} miktarını artır`}>
                  +
                </button>
                <button type="button" className={smallButton} onClick={() => onRemove?.(section, item.ingredientId)} aria-label={`${definition.name} malzemesini çıkar`}>
                  ×
                </button>
              </>
            )}
          </span>
        </li>
      )
    })

  const toppingRows = countToppings(toppings)
  const empty = dough.length === 0 && sauce.length === 0 && toppingRows.length === 0

  return (
    <aside
      aria-label="Not kağıdı"
      className="relative rotate-[0.6deg] rounded-sm bg-[#fffbea] px-5 pt-8 pb-6 text-[15px] shadow-[0_8px_24px_rgba(43,33,28,0.12)]"
      style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 27px, #e8dcc2 27px 28px)', lineHeight: '28px' }}
    >
      <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-tomato/25" />
      <h2 className="font-display text-2xl font-bold text-tomato">Tarifim</h2>

      {empty && <p className="text-muted">Eklediğin malzemeler burada yazılacak.</p>}

      {dough.length > 0 && (
        <div className="mt-2">
          <h3 className="font-bold uppercase tracking-wide text-ink/70">Hamur</h3>
          <ul>{rows('dough', dough, DOUGH_INGREDIENTS)}</ul>
        </div>
      )}
      {sauce.length > 0 && (
        <div className="mt-2">
          <h3 className="font-bold uppercase tracking-wide text-ink/70">Sos</h3>
          <ul>{rows('sauce', sauce, SAUCE_INGREDIENTS)}</ul>
        </div>
      )}
      {toppingRows.length > 0 && (
        <div className="mt-2">
          <h3 className="font-bold uppercase tracking-wide text-ink/70">Üzeri</h3>
          <ul>
            {toppingRows.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2 py-0.5">
                <span>{row.name}</span>
                <span className="flex items-center gap-1 whitespace-nowrap font-semibold">
                  {row.count} {row.unit}
                  {editable === 'toppings' && (
                    <button type="button" className={smallButton} onClick={() => onRemoveTopping?.(row.id)} aria-label={`Bütün ${row.name} parçalarını kaldır`}>
                      ×
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {done.length > 0 && (
        <div className="mt-2">
          <h3 className="font-bold uppercase tracking-wide text-ink/70">Yapılanlar</h3>
          <ul>
            {done.map((text) => (
              <li key={text} className="flex gap-2">
                <svg viewBox="0 0 16 16" className="mt-2 h-3.5 w-3.5 shrink-0 text-basil" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg>
                {text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}
