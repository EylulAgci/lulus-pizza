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
}

/** Atölyenin sol tarafındaki malzeme tepsisi. Telefonda yatay kayan bir şerit olur. */
export default function IngredientTray({ title, items, onAdd, disabled }: Props) {
  return (
    <section aria-label={title} className="rounded-3xl border border-line bg-paper p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">{title}</h2>
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <DraggableItem
              label={`${item.name} ekle`}
              image={workshopImage(item.image)}
              disabled={disabled}
              onRelease={(point) => onAdd(item.id, point)}
            >
              <span className="flex w-24 cursor-grab flex-col items-center gap-1 rounded-2xl border border-line bg-white p-2 transition hover:-translate-y-0.5 hover:border-tomato hover:shadow-sm active:cursor-grabbing lg:w-full">
                <img src={workshopImage(item.image)} alt="" draggable={false} className="h-14 w-14 object-contain" />
                <span className="text-center text-xs font-semibold leading-tight">{item.name}</span>
              </span>
            </DraggableItem>
          </li>
        ))}
      </ul>
    </section>
  )
}
