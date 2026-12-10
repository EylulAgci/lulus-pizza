import { workshopImage } from '../../data/pizzaWorkshop'
import type { WorkshopIngredient } from '../../interfaces/workshop'

interface Props {
  ingredient: WorkshopIngredient
  /** Kabın ağzı: dökülen şey buraya iner (sahneye göre %). */
  mouth: { left: number; top: number }
  /** Paketin/şişenin ağzın hangi yanında durduğu. */
  side: 'left' | 'right'
}

/** Dökme animasyonunun süresi; sayfa bu süreden sonra animasyonu kaldırır. */
export const POUR_MS = 1700

/** Akışın kalınlığı (sahne genişliğine göre %): un geniş ve tozlu, su ve yağ ince. */
const STREAM_WIDTH: Record<string, number> = { un: 4.5, su: 2, zeytinyagi: 1.2 }

/** Eğilmiş kabın ağzının, dökülen yerin ne kadar yukarısında kaldığı (%). */
const DROP_HEIGHT = 17
/** Kabın ortası ile eğilmiş haldeki ağzı arasındaki mesafe (yatay, dikey %). */
const TILT_OFFSET = { x: 10, y: 4.6 }

/**
 * Bir malzemenin miksere/tencereye girişini gösterir:
 * paket veya şişe ağzın yanında belirip eğilir, içindeki akar ya da serpilir;
 * bütün malzemeler (domates gibi) yukarıdan düşer.
 */
export default function PourAnimation({ ingredient, mouth, side }: Props) {
  const { kind, color } = ingredient.pour
  const image = workshopImage(ingredient.image)

  if (kind === 'drop') {
    return (
      <img
        src={image}
        alt=""
        className="pointer-events-none absolute z-20 w-[16%] animate-[fall-in_0.9s_ease-in_forwards] drop-shadow-lg"
        style={{ left: `${mouth.left}%`, top: `${mouth.top}%` }}
      />
    )
  }

  // Kap ağzın sol veya sağ üstünde durur; 115 derece eğilince ağzı, dökülen yerin tam üstüne gelir.
  const direction = side === 'left' ? 1 : -1
  const container = (
    <img
      src={image}
      alt=""
      className="pointer-events-none absolute z-20 w-[22%] drop-shadow-xl"
      style={{
        left: `${mouth.left - direction * TILT_OFFSET.x}%`,
        top: `${mouth.top - DROP_HEIGHT - TILT_OFFSET.y}%`,
        ['--tilt' as string]: `${direction * 115}deg`,
        animation: `${kind === 'pour' ? 'tilt-pour' : 'tilt-sprinkle'} ${POUR_MS}ms ease-in-out forwards`,
      }}
    />
  )

  const fallArea = { left: `${mouth.left}%`, top: `${mouth.top - DROP_HEIGHT}%`, height: `${DROP_HEIGHT}%` }

  return (
    <>
      {kind === 'pour' ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-full"
          style={{
            ...fallArea,
            width: `${STREAM_WIDTH[ingredient.id] ?? 2}%`,
            background: `linear-gradient(to bottom, ${color}, ${color})`,
            boxShadow: ingredient.id === 'un' ? `0 0 10px 4px ${color}` : undefined,
            opacity: ingredient.id === 'un' ? 0.9 : 1,
            animation: `stream ${POUR_MS}ms ease-in-out forwards`,
          }}
        />
      ) : (
        <span aria-hidden="true" className="pointer-events-none absolute z-10 w-[5%] -translate-x-1/2" style={fallArea}>
          {Array.from({ length: 14 }, (_, index) => (
            <span
              key={index}
              className="absolute h-1.5 w-1.5 rounded-full opacity-0 shadow-sm"
              style={{
                left: `${(index * 37) % 100}%`,
                background: color,
                animation: `grain-fall 0.5s ease-in ${550 + index * 45}ms forwards`,
              }}
            />
          ))}
        </span>
      )}
      {container}
    </>
  )
}
