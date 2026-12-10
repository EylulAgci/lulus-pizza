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
    <section aria-label={title} className="rounded-3xl bg-paper/90 p-4 shadow-lg backdrop-blur-sm">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">{title}</h2>
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible">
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
                <span className="relative flex w-28 cursor-grab flex-col items-center gap-1 transition hover:-translate-y-0.5 active:cursor-grabbing lg:w-full">
                  <span
                    className={`relative grid aspect-square w-full place-items-center rounded-xl bg-contain bg-center bg-no-repeat ${
                      selected.includes(item.id) ? 'ring-3 ring-basil/70' : ''
                    }`}
                    style={{ backgroundImage: `url(${workshopImage('kap-metal')})` }}
                  >
                    <img src={workshopImage(item.image)} alt="" draggable={false} className="h-3/5 w-3/5 object-contain drop-shadow-md" />
                    {selected.includes(item.id) && (
                      <span className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-basil text-white shadow">
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                          <path d="M3 8.5l3 3 7-7" />
                        </svg>
                      </span>
                    )}
                  </span>
                  <span className="rounded-full bg-white/90 px-2 py-0.5 text-center text-xs font-semibold leading-tight shadow-sm">{item.name}</span>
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
