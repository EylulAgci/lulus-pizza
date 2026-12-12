import type { SauceType } from '../../interfaces/order'
import type { PlacedTopping } from '../../interfaces/workshop'
import PizzaPreview from '../workshop/PizzaPreview'

interface Props {
  toppings: PlacedTopping[]
  sauce?: SauceType
  className?: string
}

/** Yukarıdan görünen seramik bir tabakta pişmiş pizza. */
export default function Plate({ toppings, sauce, className = '' }: Props) {
  // Dışarıdan konum verilmediyse (absolute) pizza tabağa göre yerleşsin diye tabak relative olur.
  const position = /\b(absolute|fixed)\b/.test(className) ? '' : 'relative'
  return (
    <div
      className={`${position} aspect-square rounded-full shadow-[0_18px_40px_rgba(28,51,23,0.35)] ${className}`}
      style={{
        background:
          'radial-gradient(circle at 50% 50%, #f2efe8 0 60%, #e4dfd5 66%, #f5f2ec 70%, #d9d3c8 100%), #ece7de',
      }}
    >
      {/* Pizza tabağın iç kısmına oturur (kenar payı tabağın kendi boyutuna göredir). */}
      <PizzaPreview build={{ toppings }} sauce={sauce} baked className="!absolute inset-[7%]" />
    </div>
  )
}
