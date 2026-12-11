import { findTopping, normalizeToppings, workshopImage } from '../../data/pizzaWorkshop'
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
/** Sossuz tabanın pişmiş hali ve acılı sosun rengi, mevcut görsellerin renk ayarıyla elde edilir. */
const SAUCE_FILTER: Partial<Record<SauceType, string>> = {
  acili: 'saturate(1.15) hue-rotate(-4deg) brightness(0.86) contrast(1.05)',
}
const PLAIN_BAKED = 'sepia(0.45) saturate(1.4) brightness(0.9)'

export default function PizzaPreview({ build, sauce = 'domates', baked = false, doneness = 'ok', spreadFrom = null, className = '' }: Props) {
  // Katmanlar eklenme sırasıyla çizilir: en son serpilen malzeme en üstte görünür.
  const layers = normalizeToppings(build.toppings)
    .map((item) => findTopping(item.toppingId))
    .filter((topping) => topping !== undefined)

  return (
    <div className={`relative aspect-square ${className}`} style={{ filter: baked ? DONENESS_FILTER[doneness] : undefined }}>
      <img
        src={workshopImage(sauce === 'yok' ? 'acik-hamur' : baked ? 'pismis-taban' : 'soslu-hamur')}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-contain"
        style={{ filter: sauce === 'yok' ? (baked ? PLAIN_BAKED : undefined) : SAUCE_FILTER[sauce] }}
      />
      {layers.map((topping) => {
        const origin = spreadFrom?.toppingId === topping.id ? spreadFrom : null
        return (
          <img
            key={topping.id}
            src={workshopImage(topping.layer)}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full select-none object-contain"
            style={{
              // Eriyen peynir pişince biraz yayılır ve kızarır; diğerleri hafifçe koyulaşır.
              transform: baked && topping.melts ? 'scale(1.06)' : undefined,
              filter: baked ? (topping.melts ? 'sepia(0.35) saturate(1.3) brightness(1.02)' : 'brightness(0.9) saturate(1.1)') : undefined,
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
    </div>
  )
}
