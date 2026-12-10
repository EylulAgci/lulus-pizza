import { findTopping, workshopImage } from '../../data/pizzaWorkshop'
import type { PizzaBuild } from '../../interfaces/workshop'

interface Props {
  build: PizzaBuild
  /** Pişmiş hali: taban kızarır, peynirler erir. */
  baked?: boolean
  /** Verilirse parçalar düğme olur ve dokununca kaldırılır. */
  onRemove?: (id: string) => void
  className?: string
}

/** Pizzayı taban ve üstündeki parçalarla birlikte çizer. Kare bir alanı doldurur. */
export default function PizzaPreview({ build, baked = false, onRemove, className = '' }: Props) {
  return (
    <div className={`relative aspect-square ${className}`}>
      <img
        src={workshopImage(baked ? 'pismis-taban' : 'soslu-hamur')}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-contain"
      />
      {/* Peynir hangi sırada eklenirse eklensin en alta çizilir; diğer malzemeler üstünde görünür. */}
      {[...build.toppings]
        .sort((a, b) => Number(Boolean(findTopping(b.toppingId)?.melts)) - Number(Boolean(findTopping(a.toppingId)?.melts)))
        .map((piece, index) => {
        const topping = findTopping(piece.toppingId)
        if (!topping) return null
        const scale = baked && topping.melts ? 1.25 : 1
        const style = {
          left: `${piece.x * 100}%`,
          top: `${piece.y * 100}%`,
          width: `${topping.size * 100 * scale}%`,
          transform: `translate(-50%, -50%) rotate(${piece.rotation}deg)`,
          filter: baked ? (topping.melts ? 'brightness(1.02) sepia(0.35) saturate(1.3)' : 'brightness(0.88) saturate(1.15) sepia(0.12)') : undefined,
          opacity: baked && topping.melts ? 0.95 : 1,
          // Serpilen parçalar art arda düşsün diye küçük bir gecikme.
          animationDelay: `${(index % 14) * 35}ms`,
          animationFillMode: 'backwards' as const,
        }
        const image = <img src={workshopImage(topping.image)} alt="" draggable={false} className="w-full select-none" />
        return onRemove ? (
          <button
            key={piece.id}
            type="button"
            onClick={() => onRemove(piece.id)}
            aria-label={`${topping.name} parçasını kaldır`}
            className="absolute animate-[drop-in_0.25s_ease-out] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-white"
            style={style}
          >
            {image}
          </button>
        ) : (
          <span key={piece.id} className="absolute" style={style}>
            {image}
          </span>
        )
      })}
    </div>
  )
}
