import { findTopping, normalizeToppings, workshopImage } from '../../data/pizzaWorkshop'
import type { PizzaBuild } from '../../interfaces/workshop'

export type Doneness = 'pale' | 'ok' | 'burnt'

interface Props {
  build: PizzaBuild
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
export default function PizzaPreview({ build, baked = false, doneness = 'ok', spreadFrom = null, className = '' }: Props) {
  // Peynir hangi sırada eklenirse eklensin en alta çizilir; diğer malzemeler üstünde görünür.
  const layers = normalizeToppings(build.toppings)
    .map((item) => findTopping(item.toppingId))
    .filter((topping) => topping !== undefined)
    .sort((a, b) => Number(Boolean(b.melts)) - Number(Boolean(a.melts)))

  return (
    <div className={`relative aspect-square ${className}`} style={{ filter: baked ? DONENESS_FILTER[doneness] : undefined }}>
      <img
        src={workshopImage(baked ? 'pismis-taban' : 'soslu-hamur')}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-contain"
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
