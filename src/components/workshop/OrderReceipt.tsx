import { countToppings, discountRate, findCrust, findSauce, findSize, findSpice, findTopping, formatPrice, lineTotal, pizzaPrice, workshopImage } from '../../data/pizzaWorkshop'
import type { CrustType, PizzaSize, SauceType } from '../../interfaces/order'
import type { PlacedTopping } from '../../interfaces/workshop'

interface Props {
  size: PizzaSize
  crust: CrustType
  /** Sos henüz seçilmediyse boştur; fişte yazmaz. */
  sauce: SauceType | null
  toppings: PlacedTopping[]
  /** Serpilen baharatlar. */
  spices?: string[]
  /** Kaç adet sipariş edildiği; birden fazlaysa toplamın üstünde yazar. */
  quantity?: number
  /** Malzemeler fişten kaldırılabilir (yalnızca malzeme adımındayken). */
  onRemoveTopping?: (toppingId: string) => void
  /** Baharatlar fişten kaldırılabilir (yalnızca baharat adımındayken). */
  onRemoveSpice?: (spiceId: string) => void
  /** Fiş ekrandan uzun olursa içinde kaydırılsın (sipariş oluştururken). */
  scroll?: boolean
}

const smallButton = 'grid h-6 w-6 shrink-0 place-items-center rounded-full text-base font-bold text-ink/70 hover:bg-ink/10 hover:text-ink'
const sectionTitle = 'border-b border-dashed border-ink/40 pb-1 text-[13px] font-bold tracking-[0.18em] uppercase text-ink'
const rowLine = 'flex items-center gap-2 border-b border-dotted border-ink/20 py-1 last:border-b-0'
/** Ek ücreti olmayan seçenekler "dahil" yazar. */
const priceText = (price: number) => (price === 0 ? 'dahil' : formatPrice(price))

/** Fişin alt ve üst kenarındaki yırtık, testere dişi kesik. */
const ZIGZAG =
  'conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / 14px 51% repeat-x, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 14px 51% repeat-x'
/** Kağıdın hafif kıvrılmış gibi görünmesi için kenarlarda gölge, ortasında ışık. */
const PAPER_LIGHT =
  'linear-gradient(100deg, rgba(60,45,30,0.08), transparent 18%, rgba(255,255,255,0.55) 48%, transparent 72%, rgba(60,45,30,0.1)), linear-gradient(to bottom, rgba(60,45,30,0.05), transparent 12%, transparent 88%, rgba(60,45,30,0.07))'

/** Sipariş fişi: seçilen her şey fiyatıyla birlikte anında buraya yazılır. */
export default function OrderReceipt({ size, crust, sauce, toppings, spices = [], quantity = 1, onRemoveTopping, onRemoveSpice, scroll = false }: Props) {
  const sizeOption = findSize(size)
  const crustOption = findCrust(crust)
  const sauceOption = sauce ? findSauce(sauce) : null
  const toppingRows = countToppings(toppings)
  const unitPrice = pizzaPrice({ size, crust, sauce: sauce ?? 'domates', toppings, spices })
  const spiceRows = spices.map(findSpice).filter((spice) => spice !== undefined)
  const rate = discountRate(quantity)

  return (
    // Market fişi gibi: ince termal kağıt, kenarları testere dişi, hafif kıvrık ve masanın üstüne gölge düşürüyor.
    <aside
      aria-label="Sipariş fişi"
      className="relative text-ink [filter:drop-shadow(0_2px_2px_rgba(43,33,28,0.18))_drop-shadow(0_14px_18px_rgba(43,33,28,0.28))]"
      style={{ transform: 'perspective(1000px) rotateX(3deg) rotate(-0.8deg)' }}
    >
      {/* Fişi tutan kraft bant */}
      <span aria-hidden="true" className="absolute -top-2.5 left-1/2 z-10 h-7 w-24 -translate-x-1/2 rotate-2 rounded-sm bg-[#e2c792]/85 shadow-sm" />
      <div
        // Fiş ekrandan uzun olursa alttaki adım çubuğuna taşmaz; satırlar fişin içinde kaydırılarak görülür.
        className={`bg-[#fbfaf4] px-5 pt-7 pb-6 font-mono text-[14px] ${scroll ? 'overflow-y-auto [scrollbar-width:thin] lg:max-h-[calc(100vh-17rem)]' : ''}`}
        style={{ backgroundImage: PAPER_LIGHT, mask: ZIGZAG, WebkitMask: ZIGZAG }}
      >
        <h2 className="text-center font-display text-3xl font-bold text-tomato">Lulu&apos;s</h2>
        <p className="mb-2 border-b border-dashed border-ink/40 pb-2 text-center text-[11px] tracking-[0.3em] text-ink/60 uppercase">Sipariş fişi</p>

        <div className="mt-2.5">
          <h3 className={sectionTitle}>Pizza</h3>
          <ul>
            <li className={rowLine}>
              <span className="flex-1">
                {sizeOption.name} boy <span className="text-ink/60">({sizeOption.detail.split(',')[0]})</span>
              </span>
              <span className="whitespace-nowrap font-semibold">{formatPrice(sizeOption.price)}</span>
            </li>
            <li className={rowLine}>
              <span className="flex-1">{crustOption.name}</span>
              <span className="whitespace-nowrap font-semibold">{priceText(crustOption.price)}</span>
            </li>
            {sauceOption && (
              <li className={rowLine}>
                <span className="flex-1">{sauceOption.name}</span>
                <span className="whitespace-nowrap font-semibold">{priceText(sauceOption.price)}</span>
              </li>
            )}
          </ul>
        </div>

        {toppingRows.length > 0 && (
          <div className="mt-2.5">
            <h3 className={sectionTitle}>Malzemeler</h3>
            <ul>
              {toppingRows.map((row) => {
                const topping = findTopping(row.id)
                return (
                  <li key={row.id} className={rowLine}>
                    {topping && <img src={workshopImage(topping.image)} alt="" className="h-7 w-7 shrink-0 object-contain drop-shadow-sm" />}
                    <span className="min-w-0 flex-1">
                      {row.name}
                      <span className="block text-[11px] text-ink/60">
                        {row.count} {row.unit}
                      </span>
                    </span>
                    <span className="whitespace-nowrap font-semibold">{formatPrice(row.price)}</span>
                    {onRemoveTopping && (
                      <button type="button" className={smallButton} onClick={() => onRemoveTopping(row.id)} aria-label={`${row.name} malzemesini kaldır`}>
                        ×
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {spiceRows.length > 0 && (
          <div className="mt-2.5">
            <h3 className={sectionTitle}>Baharatlar</h3>
            <ul>
              {spiceRows.map((spice) => (
                <li key={spice.id} className={rowLine}>
                  <img src={workshopImage(spice.image)} alt="" className="h-7 w-7 shrink-0 object-contain drop-shadow-sm" />
                  <span className="min-w-0 flex-1">
                    {spice.name}
                    <span className="block text-[11px] text-ink/60">1 {spice.unit}</span>
                  </span>
                  <span className="whitespace-nowrap font-semibold">{formatPrice(spice.price)}</span>
                  {onRemoveSpice && (
                    <button type="button" className={smallButton} onClick={() => onRemoveSpice(spice.id)} aria-label={`${spice.name} baharatını kaldır`}>
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3 border-t-2 border-ink/70 pt-2">
          {quantity > 1 && (
            <p className="flex justify-between text-ink/70">
              <span>Adet</span>
              <span>
                {quantity} x {formatPrice(unitPrice)}
              </span>
            </p>
          )}
          {rate > 0 && (
            <p className="flex justify-between font-semibold text-basil">
              <span>İndirim %{Math.round(rate * 100)}</span>
              <span>-{formatPrice(unitPrice * quantity - lineTotal(unitPrice, quantity))}</span>
            </p>
          )}
          <p className="flex items-baseline justify-between text-lg font-bold">
            <span>TOPLAM</span>
            <span>{formatPrice(lineTotal(unitPrice, quantity))}</span>
          </p>
        </div>

        {/* Fişin altı: barkod */}
        <div aria-hidden="true" className="mt-4 border-t border-dashed border-ink/40 pt-3">
          <div className="mx-auto h-9 w-4/5 bg-[repeating-linear-gradient(90deg,#2b211c_0_2px,transparent_2px_4px,#2b211c_4px_5px,transparent_5px_8px,#2b211c_8px_11px,transparent_11px_13px)] opacity-80" />
          <p className="mt-1 text-center text-[11px] tracking-[0.3em] text-ink/60 uppercase">Afiyet olsun</p>
        </div>
      </div>
    </aside>
  )
}
