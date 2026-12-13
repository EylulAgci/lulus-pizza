import type { ReactNode } from 'react'
import type { SauceType } from '../../interfaces/order'
import type { PlacedTopping } from '../../interfaces/workshop'
import PizzaPreview from '../workshop/PizzaPreview'

interface Props {
  /** Verilmezse tahta boş durur. */
  toppings?: PlacedTopping[]
  /** Pizzanın fotoğrafı; verilirse katmanlı çizim yerine bu gösterilir. */
  photo?: string
  /** Tahtanın üstüne konacak başka şeyler (ör. hamur ve malzemeler). */
  children?: ReactNode
  sauce?: SauceType
  className?: string
  /** Sayfa açılır açılmaz görünen tabaklar (açılış bölümü) beklemeden yüklenir; diğerleri ekrana yaklaşınca yüklenir. */
  eager?: boolean
}

/** Yukarıdan görünen yuvarlak, kenarı hafif yükseltilmiş meşe servis tahtasında pişmiş pizza. */
export default function Plate({ toppings, photo, sauce, children, className = '', eager = false }: Props) {
  const loading = eager ? 'eager' : 'lazy'
  // Dışarıdan konum verilmediyse (absolute) pizza tahtaya göre yerleşsin diye tahta relative olur.
  const position = /\b(absolute|fixed)\b/.test(className) ? '' : 'relative'
  return (
    <div className={`${position} aspect-square rounded-full shadow-[0_18px_36px_rgba(28,51,23,0.32)] ${className}`}>
      <img src="/images/ana-sayfa/tahta.webp" loading={loading} decoding="async" alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
      {/* Pizza tahtanın iç kısmına oturur (kenar payı tahtanın kendi boyutuna göredir). */}
      {photo && <img src={photo} loading={loading} decoding="async" alt="" draggable={false} className="absolute inset-[7%] h-[86%] w-[86%] select-none object-contain" />}
      {!photo && toppings && <PizzaPreview build={{ toppings }} sauce={sauce} baked className="!absolute inset-[8%]" />}
      {children}
    </div>
  )
}
