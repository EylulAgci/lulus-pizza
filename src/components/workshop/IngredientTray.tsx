import type { ReactNode } from 'react'
import { formatPrice, workshopImage } from '../../data/pizzaWorkshop'
import DraggableItem from './DraggableItem'

interface TrayItem {
  id: string
  name: string
  image: string
  /** Varsa bölmenin köşesinde fiyatı yazar. */
  price?: number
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
  /** Bölmede görünen kabın görseli; verilmezse malzemenin çelik haznesi kullanılır. */
  container?: (id: string) => string
  /** Tepsi yoktur: çelik kaplar doğrudan tezgahın üstünde iki sütun halinde durur, başlık kağıt bir etikettir. */
  pans?: boolean
}

/** Kağıt şeridin iki ucu yırtık gibi tırtıklıdır. */
const TORN_STRIP =
  'polygon(0 8%, 3% 0, 97% 4%, 100% 0, 98.5% 22%, 100% 40%, 98% 58%, 100% 78%, 98.5% 100%, 2% 96%, 0 100%, 1.5% 80%, 0 62%, 2% 44%, 0 26%)'

/** Sol taraftaki malzeme tepsisi. Telefonda yatay kayan bir şerit olur. */
const check = (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
    <path d="M3 8.5l3 3 7-7" />
  </svg>
)

export default function IngredientTray({ title, items, onAdd, disabled, selected = [], ghost, metal = false, container = (id) => `hazne-${id}`, pans = false }: Props) {
  if (pans) {
    return (
      <section aria-label={title}>
        {/* Başlık, tezgaha yapıştırılmış yırtık kenarlı bir kağıt şerittir; üstüne elle yazılmış gibi durur. */}
        <h2
          className="relative mx-auto mb-4 w-fit -rotate-2 bg-[#f6eedb] px-8 pt-1 pb-1.5 font-script text-[2rem] leading-none font-bold text-ink shadow-[0_3px_6px_rgba(0,0,0,0.28)]"
          style={{ clipPath: TORN_STRIP }}
        >
          {title}
        </h2>
        {/* Kaydırma çubuğu görünmez; liste parmakla ya da fare tekerleğiyle kaydırılır. */}
        <ul className="-mx-1 flex gap-x-3 gap-y-5 overflow-x-auto px-1 pb-3 [scrollbar-width:none] lg:grid lg:max-h-[calc(100vh-22rem)] lg:grid-cols-2 lg:overflow-x-visible lg:overflow-y-auto lg:pt-1 [&::-webkit-scrollbar]:hidden">
          {items.map((item) => {
            const isSelected = selected.includes(item.id)
            return (
              <li key={item.id} className="w-28 shrink-0 lg:w-auto">
                <DraggableItem
                  label={`${item.name} ekle`}
                  image={workshopImage(item.image)}
                  disabled={disabled}
                  pressed={selected.length ? isSelected : undefined}
                  ghost={ghost?.(item)}
                  onRelease={(point) => onAdd(item.id, point)}
                >
                  <span className="relative block cursor-grab pb-4 transition hover:-translate-y-0.5 active:cursor-grabbing">
                    <img
                      src={workshopImage(container(item.id))}
                      alt=""
                      draggable={false}
                      className={`block aspect-square w-full select-none object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.35)] ${isSelected ? 'rounded-xl ring-3 ring-basil' : ''}`}
                    />
                    {item.price !== undefined && (
                      <span className="absolute top-1 left-1 rounded-full bg-ink/85 px-2 py-0.5 text-[13px] font-bold text-cream shadow">{formatPrice(item.price)}</span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full text-base leading-none font-bold shadow ${
                        isSelected ? 'bg-basil text-white' : 'bg-white/95 text-ink'
                      }`}
                    >
                      {isSelected ? check : '+'}
                    </span>
                    {/* Malzemenin adı da başlık gibi yırtık kenarlı bir kağıt şeride yazılıdır. */}
                    <span
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 -rotate-1 bg-[#f6eedb] px-3 pt-0.5 pb-1 font-script text-xl leading-none font-bold whitespace-nowrap text-ink shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
                      style={{ clipPath: TORN_STRIP }}
                    >
                      {item.name}
                    </span>
                  </span>
                </DraggableItem>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  if (metal) {
    // Pizzacılardaki gibi çelik, bölmeli bir malzeme tepsisi: her bölmede bir malzeme, köşesinde ekleme işareti, altında adı.
    return (
      <section
        aria-label={title}
        className="rounded-[1.75rem] border border-zinc-400/70 bg-gradient-to-b from-zinc-100 via-zinc-300 to-zinc-400 p-3 shadow-[inset_0_2px_3px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(0,0,0,0.15),0_12px_28px_rgba(0,0,0,0.35)]"
      >
        <h2 className="mb-3 flex items-center justify-center gap-2 font-display text-xl font-bold text-ink">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path d="M3 5.5C8.5 2.8 15.5 2.8 21 5.5L12 21z" fill="#f2b84b" stroke="#b9632d" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M3 5.5C8.5 2.8 15.5 2.8 21 5.5" fill="none" stroke="#c98a4b" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="10" cy="9" r="1.5" fill="#c2412d" />
            <circle cx="14.5" cy="11" r="1.4" fill="#c2412d" />
            <circle cx="12" cy="15" r="1.2" fill="#c2412d" />
          </svg>
          {title}
        </h2>
        {/* Çok malzeme varsa geniş ekranda üç sütun olur; yine sığmazsa tepsi kendi içinde kaydırılır. */}
        <ul
          className={`-mx-1 flex gap-x-2.5 gap-y-4 overflow-x-auto px-1 pb-3 lg:grid lg:max-h-[calc(100vh-19rem)] lg:overflow-x-visible lg:overflow-y-auto lg:pt-1 lg:[scrollbar-width:thin] ${
            items.length > 10 ? 'lg:grid-cols-3 lg:gap-x-2 lg:gap-y-3' : 'lg:grid-cols-2'
          }`}
        >
          {items.map((item) => {
            const isSelected = selected.includes(item.id)
            return (
              <li key={item.id} className="w-32 shrink-0 lg:w-auto">
                <DraggableItem
                  label={`${item.name} ekle`}
                  image={workshopImage(item.image)}
                  disabled={disabled}
                  pressed={selected.length ? isSelected : undefined}
                  ghost={ghost?.(item)}
                  onRelease={(point) => onAdd(item.id, point)}
                >
                  <span
                    className={`relative block cursor-grab rounded-2xl bg-gradient-to-b from-zinc-400 to-zinc-200 p-1.5 shadow-[inset_0_3px_6px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 active:cursor-grabbing ${
                      isSelected ? 'ring-3 ring-basil' : ''
                    }`}
                  >
                    {/* Görseldeki kabın çelik kenarı kırpılır; bölmede yalnızca malzeme görünür. */}
                    <span className="block aspect-[5/4] overflow-hidden rounded-xl">
                      <img src={workshopImage(container(item.id))} alt="" draggable={false} className="h-full w-full scale-[1.35] select-none object-cover" />
                    </span>
                    {item.price !== undefined && (
                      <span className={`absolute rounded-full bg-ink/80 py-0.5 font-bold text-cream shadow ${items.length > 10 ? 'top-2 left-2 px-1.5 text-[10px]' : 'top-2.5 left-2.5 px-2 text-[11px]'}`}>
                        {formatPrice(item.price)}
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute top-2.5 right-2.5 grid h-6 w-6 place-items-center rounded-full text-base leading-none font-bold shadow ${
                        isSelected ? 'bg-basil text-white' : 'bg-white/95 text-ink'
                      }`}
                    >
                      {isSelected ? check : '+'}
                    </span>
                    <span
                      title={item.name}
                      className={`absolute -bottom-3 left-1/2 max-w-[100%] -translate-x-1/2 truncate rounded-full bg-white py-0.5 font-bold whitespace-nowrap text-ink shadow ${
                        items.length > 10 ? 'px-1.5 text-[10.5px] tracking-tight' : 'px-3 text-xs'
                      }`}
                    >
                      {item.name}
                    </span>
                  </span>
                </DraggableItem>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  return (
    <section aria-label={title} className="rounded-3xl bg-paper/90 p-4 shadow-lg backdrop-blur-sm">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">{title}</h2>
      <ul className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible">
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
              <span
                className={`relative flex w-28 cursor-grab flex-col items-center gap-1.5 rounded-2xl border bg-white p-2.5 transition hover:-translate-y-0.5 hover:border-tomato hover:shadow-sm active:cursor-grabbing lg:w-full ${
                  selected.includes(item.id) ? 'border-basil ring-2 ring-basil/30' : 'border-line'
                }`}
              >
                {selected.includes(item.id) && (
                  <span className="absolute top-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-basil text-white">{check}</span>
                )}
                <img src={workshopImage(item.image)} alt="" draggable={false} className="h-20 w-20 object-contain lg:h-24 lg:w-24" />
                <span className="text-center text-sm font-semibold leading-tight lg:text-base">{item.name}</span>
              </span>
            </DraggableItem>
          </li>
        ))}
      </ul>
    </section>
  )
}
