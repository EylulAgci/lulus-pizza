import { useId, type ReactNode } from 'react'
import type { SauceType } from '../../interfaces/order'
import type { PlacedTopping } from '../../interfaces/workshop'
import PizzaPreview from '../workshop/PizzaPreview'

interface Props {
  /** Verilmezse tahta boş durur. */
  toppings?: PlacedTopping[]
  /** Tahtanın üstüne konacak başka şeyler (ör. hamur ve malzemeler). */
  children?: ReactNode
  sauce?: SauceType
  className?: string
}

/** Yukarıdan görünen yuvarlak, kenarı hafif yükseltilmiş meşe servis tahtasında pişmiş pizza. */
export default function Plate({ toppings, sauce, children, className = '' }: Props) {
  // Dışarıdan konum verilmediyse (absolute) pizza tahtaya göre yerleşsin diye tahta relative olur.
  const position = /\b(absolute|fixed)\b/.test(className) ? '' : 'relative'
  const id = useId().replace(/:/g, '')
  return (
    <div className={`${position} aspect-square rounded-full shadow-[0_18px_40px_rgba(28,51,23,0.35)] ${className}`}>
      {/* Ahşap: düz renk üstüne yatay uzayan gürültüden damarlar, iç kısımda ince bir oluk ve kenarda ışık. */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id={`${id}-c`}>
            <circle cx="50" cy="50" r="50" />
          </clipPath>
          {/* İki katman damar: geniş, yumuşak bantlar ve ince, sık çizgiler. */}
          <filter id={`${id}-g`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="2" seed="4" result="bant" />
            <feColorMatrix in="bant" values="0 0 0 0 0.62  0 0 0 0 0.36  0 0 0 0 0.14  3.2 0 0 0 -1.35" result="bantRenk" />
            <feTurbulence type="fractalNoise" baseFrequency="0.03 0.6" numOctaves="3" seed="9" result="cizgi" />
            <feColorMatrix in="cizgi" values="0 0 0 0 0.55  0 0 0 0 0.3  0 0 0 0 0.1  4.5 0 0 0 -2.15" result="cizgiRenk" />
            <feMerge>
              <feMergeNode in="bantRenk" />
              <feMergeNode in="cizgiRenk" />
            </feMerge>
          </filter>
          <radialGradient id={`${id}-l`} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#ffe6c2" stopOpacity="0.16" />
            <stop offset="1" stopColor="#000" stopOpacity="0.08" />
          </radialGradient>
        </defs>
        <g clipPath={`url(#${id}-c)`}>
          <rect width="100" height="100" fill="#dcaa6c" />
          <rect width="100" height="100" filter={`url(#${id}-g)`} opacity="0.75" />
          <rect width="100" height="100" fill={`url(#${id}-l)`} />
        </g>
        <circle cx="50" cy="50" r="49.3" fill="none" stroke="#e8bf8a" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="46" fill="none" stroke="#9c6a37" strokeOpacity="0.55" strokeWidth="0.7" />
        <circle cx="50" cy="50" r="45.4" fill="none" stroke="#f0cf9f" strokeOpacity="0.6" strokeWidth="0.5" />
      </svg>
      {/* Pizza tahtanın iç kısmına oturur (kenar payı tahtanın kendi boyutuna göredir). */}
      {toppings && <PizzaPreview build={{ toppings }} sauce={sauce} baked className="!absolute inset-[8%]" />}
      {children}
    </div>
  )
}
