import type { ReactNode } from 'react'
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
  return (
    <div className={`${position} aspect-square rounded-full shadow-[0_18px_36px_rgba(28,51,23,0.32)] ${className}`}>
      <img src="/images/ana-sayfa/tahta.webp" alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
      {/* Pizza tahtanın iç kısmına oturur (kenar payı tahtanın kendi boyutuna göredir). */}
      {toppings && <PizzaPreview build={{ toppings }} sauce={sauce} baked className="!absolute inset-[8%]" />}
      {children}
    </div>
  )
}
