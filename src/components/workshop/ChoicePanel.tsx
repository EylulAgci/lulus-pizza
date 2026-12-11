import { useId } from 'react'
import { formatPrice, type MenuOption } from '../../data/pizzaWorkshop'

export interface ChoiceGroup {
  title: string
  options: MenuOption<string>[]
  value: string | null
  onChange: (id: string) => void
}

interface Props {
  title: string
  groups: ChoiceGroup[]
  disabled?: boolean
}

/** Hamur ve sos adımlarında soldaki seçenek kartı: her grupta bir seçenek seçilir, fiyatı yanında yazar. */
export default function ChoicePanel({ title, groups, disabled = false }: Props) {
  // Kart telefonda ve geniş ekranda ayrı ayrı çizildiği için radyo grubu adları her kartta benzersizdir.
  const id = useId()
  return (
    <section aria-label={title} className="rounded-3xl bg-paper/95 p-4 shadow-lg backdrop-blur-sm">
      <h2 className="mb-3 font-display text-xl font-bold">{title}</h2>
      <div className="space-y-4">
        {groups.map((group) => (
          <fieldset key={group.title} disabled={disabled}>
            <legend className="mb-2 text-xs font-bold tracking-wide text-muted uppercase">{group.title}</legend>
            {/* Telefonda seçenekler yan yana üç kutu, geniş ekranda alt alta satırlardır. */}
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
              {group.options.map((option) => {
                const checked = group.value === option.id
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer flex-col items-start gap-1 rounded-2xl border bg-white px-3 py-2.5 lg:flex-row lg:items-center lg:gap-3 transition hover:border-tomato has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-tomato/40 ${
                      checked ? 'border-tomato ring-2 ring-tomato/25' : 'border-line'
                    } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`${id}-${group.title}`}
                      value={option.id}
                      checked={checked}
                      onChange={() => group.onChange(option.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`hidden h-5 w-5 shrink-0 place-items-center rounded-full border-2 lg:grid ${checked ? 'border-tomato' : 'border-ink/30'}`}
                    >
                      {checked && <span className="h-2.5 w-2.5 rounded-full bg-tomato" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight lg:text-base">{option.name}</span>
                      <span className="hidden text-xs text-muted lg:block">{option.detail}</span>
                    </span>
                    <span className="whitespace-nowrap text-sm font-bold">{option.price === 0 ? 'dahil' : formatPrice(option.price)}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  )
}
