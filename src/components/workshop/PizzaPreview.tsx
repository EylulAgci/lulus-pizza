import { findSpice, findTopping, normalizeToppings, SAUCE_LAYERS, workshopImage } from '../../data/pizzaWorkshop'
import type { SauceType } from '../../interfaces/order'
import type { PizzaBuild } from '../../interfaces/workshop'

export type Doneness = 'pale' | 'ok' | 'burnt'

interface Props {
  build: PizzaBuild
  /** Tabandaki sos; sossuz pizzada açılmış çiğ hamur, acılıda daha koyu kırmızı sos görünür. */
  sauce?: SauceType
  /** Pişmiş hali: taban kızarır, peynirler erir. */
  baked?: boolean
  /** Pişme derecesi; yalnızca pişmiş halde kullanılır. */
  doneness?: Doneness
  /** Yeni serpilen malzemenin hangi noktadan yayılacağı (pizzaya göre 0-1). */
  spreadFrom?: { toppingId: string; x: number; y: number } | null
  /** Baharatlar eklenirken belirerek gelir; yalnızca baharat adımında açıktır, başka sahnelerde baharat hazır durur. */
  animateSpices?: boolean
  className?: string
}

const DONENESS_FILTER: Record<Doneness, string> = {
  pale: 'brightness(1.12) saturate(0.75)',
  ok: 'none',
  burnt: 'brightness(0.72) sepia(0.35) contrast(1.15)',
}

/**
 * Pizzayı tabanı ve üstündeki malzeme katmanlarıyla çizer. Kare bir alanı doldurur.
 * Her malzeme, bütün pizzaya serpilmiş tek bir katman görselidir.
 */

export default function PizzaPreview({ build, sauce = 'domates', baked = false, doneness = 'ok', spreadFrom = null, animateSpices = false, className = '' }: Props) {
  // Katmanlar eklenme sırasıyla çizilir: en son serpilen malzeme en üstte görünür.
  const layers = normalizeToppings(build.toppings)
    .map((item) => findTopping(item.toppingId))
    .filter((topping) => topping !== undefined)
  const spices = (build.spices ?? []).map(findSpice).filter((spice) => spice !== undefined)
  // Domates dışındaki soslar açılmış hamurun üstüne ayrı bir katman olarak serilir.
  const sauceLayer = SAUCE_LAYERS[sauce]
  const plainBase = sauce === 'yok' || sauceLayer !== undefined

  return (
    <div className={`relative aspect-square ${className}`} style={{ filter: baked ? DONENESS_FILTER[doneness] : undefined }}>
      <img
        // Pişince taban, kenarları kızarmış ve benekli gerçek bir pişmiş hamur görseline döner.
        src={workshopImage(plainBase ? (baked ? 'pismis-hamur' : 'acik-hamur') : baked ? 'pismis-taban' : 'soslu-hamur')}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-contain"
      />
      {sauceLayer && (
        <img
          src={workshopImage(sauceLayer)}
          alt=""
          draggable={false}
          className="absolute inset-[10%] h-[80%] w-[80%] select-none object-contain"
          style={{ filter: baked ? 'brightness(0.9) saturate(1.15) sepia(0.15)' : undefined }}
        />
      )}
      {layers.map((topping) => {
        const origin = spreadFrom?.toppingId === topping.id ? spreadFrom : null
        return (
          <img
            key={topping.id}
            // Peynir pişince kendi erimiş ve kızarmış görseline döner; diğer malzemeler hafifçe koyulaşır.
            src={workshopImage(baked && topping.melts ? `${topping.layer}-pismis` : topping.layer)}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full select-none object-contain"
            style={{
              filter: baked && !topping.melts ? 'brightness(0.86) saturate(1.15) contrast(1.05)' : undefined,
              // Elle bırakılan malzeme, bırakıldığı noktadan dışa doğru serpilir.
              ...(origin
                ? {
                    animation: 'spread 0.9s ease-out',
                    ['--spread-x' as string]: `${origin.x * 100}%`,
                    ['--spread-y' as string]: `${origin.y * 100}%`,
                  }
                : {}),
            }}
          />
        )
      })}
      {/* Baharatlar en üstte, ince bir serpinti olarak durur. */}
      {spices.map((spice) => (
        <img
          key={spice.id}
          src={workshopImage(spice.layer)}
          alt=""
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none object-contain ${animateSpices ? 'animate-[float-in_0.6s_ease-out]' : ''}`}
          style={{ filter: baked ? 'brightness(0.85)' : undefined }}
        />
      ))}
    </div>
  )
}
