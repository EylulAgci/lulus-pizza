import type { ReactNode } from 'react'
import { workshopImage } from '../../data/pizzaWorkshop'
import DraggableItem from './DraggableItem'

interface TrayItem {
  id: string
  name: string
  image: string
}

interface Props {
  title: string
  items: TrayItem[]
  onAdd: (id: string, point: { x: number; y: number } | null) => void
  disabled?: boolean
  /** Eklenmiş malzemelerin kimlikleri; kartta işaret gösterilir. */
  selected?: string[]
  /** Sürüklerken gösterilecek şekil. */
  ghost?: (item: TrayItem) => ReactNode
  /** Malzemeler metal haznelerde durur (pizza malzemeleri gibi). */
  metal?: boolean
}

/** Atölyenin sol tarafındaki malzeme tepsisi. Telefonda yatay kayan bir şerit olur. */
export default function IngredientTray({ title, items, onAdd, disabled, selected = [], ghost, metal = false }: Props) {
  return (
    <section
      aria-label={title}
      className={`rounded-3xl p-4 shadow-lg ${metal ? 'bg-gradient-to-b from-zinc-700 to-zinc-900 text-cream' : 'bg-paper/90 backdrop-blur-sm'}`}
    >
      <h2 className={`mb-3 text-sm font-bold uppercase tracking-wide ${metal ? 'text-cream/80' : 'text-muted'}`}>{title}</h2>
      {/* Metal hazneler, salata barındaki gibi çelik bir rayın içinde yan yana dizilir. */}
      <ul
        className={`-mx-1 flex overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible ${
          metal ? 'gap-1.5 rounded-xl bg-gradient-to-br from-zinc-300 via-zinc-100 to-zinc-400 p-1.5 shadow-inner' : 'gap-2'
        }`}
      >
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <DraggableItem
              label={`${item.name} ekle`}
              image={workshopImage(item.image)}
              disabled={disabled}
              pressed={selected.length ? selected.includes(item.id) : undefined}
              ghost={ghost?.(item)}
              onRelease={(point) => onAdd(item.id, point)}
            >
              {metal ? (
                // Salata barındaki gibi malzemeyle dolu şeffaf bir hazne; adı kabın alt kenarında yazar.
                <span
                  className={`relative block w-28 cursor-grab overflow-hidden rounded-lg transition hover:-translate-y-0.5 hover:brightness-105 active:cursor-grabbing lg:w-full ${
                    selected.includes(item.id) ? 'ring-3 ring-basil' : ''
                  }`}
                >
                  <img src={workshopImage(`hazne-${item.id}`)} alt="" draggable={false} className="aspect-square w-full object-cover" />
                  <span className="absolute inset-x-1 bottom-1 truncate rounded-md bg-ink/70 px-1.5 py-0.5 text-center text-[11px] font-semibold text-cream">
                    {item.name}
                  </span>
                  {selected.includes(item.id) && (
                    <span className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-basil text-white shadow">
                      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                        <path d="M3 8.5l3 3 7-7" />
                      </svg>
                    </span>
                  )}
                </span>
              ) : (
              <span
                className={`relative flex w-24 cursor-grab flex-col items-center gap-1 rounded-2xl border bg-white p-2 transition hover:-translate-y-0.5 hover:border-tomato hover:shadow-sm active:cursor-grabbing lg:w-full ${
                  selected.includes(item.id) ? 'border-basil ring-2 ring-basil/30' : 'border-line'
                }`}
              >
                {selected.includes(item.id) && (
                  <span className="absolute top-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-basil text-white">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M3 8.5l3 3 7-7" />
                    </svg>
                  </span>
                )}
                <img src={workshopImage(item.image)} alt="" draggable={false} className="h-14 w-14 object-contain" />
                <span className="text-center text-xs font-semibold leading-tight">{item.name}</span>
              </span>
              )}
            </DraggableItem>
          </li>
        ))}
      </ul>
    </section>
  )
}
