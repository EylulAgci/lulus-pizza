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

/** Akışın her karesinin ekranda kaldığı süre; üç kare sırayla dönünce madde akıyormuş gibi görünür. */
const FRAME_MS = 110
/** Akış görsellerinin oranı (genişlik / yükseklik). */
const FRAME_RATIO = 1024 / 1536
/** Akış, kabın boyuna göre ince kalmasın diye yatayda iki kat genişletilir. */
const FRAME_STRETCH = 2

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
  const { kind } = ingredient.pour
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

  // Dökülen madde, kabın ağzından kabın içine uzanan gerçek bir akış fotoğrafıdır; üç karesi sırayla gösterilir.
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute z-10 -translate-x-1/2"
        style={{
          left: `${mouth.left}%`,
          top: `${mouth.top - DROP_HEIGHT}%`,
          height: `${DROP_HEIGHT}%`,
          width: `${DROP_HEIGHT * FRAME_RATIO * FRAME_STRETCH}%`,
          animation: `stream ${POUR_MS}ms ease-in-out forwards`,
        }}
      >
        {[1, 2, 3].map((frame) => (
          <img
            key={frame}
            src={workshopImage(`dok-${ingredient.id}-${frame}`)}
            alt=""
            className="absolute inset-0 h-full w-full object-fill"
            style={{ animation: `frame-cycle ${FRAME_MS * 3}ms steps(1, end) ${-FRAME_MS * (frame - 1)}ms infinite` }}
          />
        ))}
      </span>
      {container}
    </>
  )
}
