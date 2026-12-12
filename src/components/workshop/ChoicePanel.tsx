import { useId } from 'react'
import { formatPrice, workshopImage, type MenuOption } from '../../data/pizzaWorkshop'

export interface ChoiceGroup {
  title: string
  options: MenuOption<string>[]
  value: string | null
  onChange: (id: string) => void
  /** `sizes`: seçenekler yan yana, her birinde boyuna göre büyüyen hamur fotoğrafı; `slices`: her seçenekte hamurun yandan görünüşü. */
  look?: 'list' | 'sizes' | 'slices'
}

/** Boy seçeneklerinde hamur fotoğrafı bu oranlarda küçülür (büyük boy kutuyu doldurur). */
const SIZE_SCALE: Record<string, number> = { kucuk: 0.66, orta: 0.83, buyuk: 1 }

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
            {/* Telefonda seçenekler yan yana üç kutu, geniş ekranda alt alta satırlardır; boylar her ekranda yan yanadır. */}
            <div className={`grid grid-cols-3 gap-2 ${group.look === 'sizes' ? '' : 'lg:grid-cols-1'}`}>
              {group.options.map((option) => {
                const checked = group.value === option.id
                if (group.look === 'sizes' || group.look === 'slices') {
                  const sizes = group.look === 'sizes'
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border bg-white px-2 pt-2 pb-2.5 text-center transition hover:border-tomato has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-tomato/40 ${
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
                      {sizes ? (
                        <span className="grid aspect-square w-full place-items-center">
                          <img
                            src={workshopImage('hamur-foto')}
                            alt=""
                            draggable={false}
                            className="select-none drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)]"
                            style={{ width: `${(SIZE_SCALE[option.id] ?? 1) * 100}%` }}
                          />
                        </span>
                      ) : (
                        // Dilimler aynı genişlikte, alta hizalıdır; hamurun kalınlığı yükseklik farkından görülür.
                        <span className="flex aspect-[3.6] w-full items-end">
                          {option.image && <img src={workshopImage(option.image)} alt="" draggable={false} className="w-full select-none" />}
                        </span>
                      )}
                      <span className="block text-sm leading-tight font-semibold lg:text-base">{option.name}</span>
                      <span className="whitespace-nowrap text-sm font-bold">{option.price === 0 ? 'dahil' : formatPrice(option.price)}</span>
                    </label>
                  )
                }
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
