import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  label: string
  image: string
  /** Bırakılınca çağrılır. Dokunuşta (sürüklemeden) nokta null olur. */
  onRelease: (point: { x: number; y: number } | null) => void
  disabled?: boolean
  /** İşaretliyse (ör. pizzada bu malzeme var) ekran okuyucuya basılı düğme olarak bildirilir. */
  pressed?: boolean
  /** Sürüklerken parmağın altında görünen şekil; verilmezse malzemenin görseli. */
  ghost?: ReactNode
  children: ReactNode
}

const DRAG_THRESHOLD = 6

/**
 * Hem sürüklenebilen hem de tıklanabilen malzeme düğmesi.
 * Fare, dokunmatik ekran ve kalem aynı şekilde çalışır; klavyede Enter/Boşluk dokunuş sayılır.
 */
export default function DraggableItem({ label, image, onRelease, disabled, pressed, ghost: ghostContent, children }: Props) {
  const start = useRef<{ x: number; y: number } | null>(null)
  const dragging = useRef(false)
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)

  function handleDown(event: PointerEvent<HTMLButtonElement>) {
    if (disabled || event.button !== 0) return
    start.current = { x: event.clientX, y: event.clientY }
    dragging.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handleMove(event: PointerEvent<HTMLButtonElement>) {
    if (!start.current) return
    const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y)
    if (!dragging.current && moved > DRAG_THRESHOLD) dragging.current = true
    if (dragging.current) setGhost({ x: event.clientX, y: event.clientY })
  }

  function handleUp(event: PointerEvent<HTMLButtonElement>) {
    if (!start.current) return
    const wasDragging = dragging.current
    start.current = null
    dragging.current = false
    setGhost(null)
    onRelease(wasDragging ? { x: event.clientX, y: event.clientY } : null)
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        // Tarayıcı hareketi kaydırma sayarsa sürükleme iptal edilir.
        onPointerCancel={() => {
          start.current = null
          dragging.current = false
          setGhost(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onRelease(null)
          }
        }}
        // Dokunmatik ekranda tepsinin kaydığı yöndeki hareket tarayıcıya bırakılır: telefonda yatay kaydırma tepsiyi kaydırır,
        // pizzaya doğru (aşağı) çekmek malzemeyi sürükler. Geniş ekranda tepsi dikey kayar, pizza yandadır.
        className="block w-full touch-pan-x select-none disabled:cursor-not-allowed disabled:opacity-40 lg:touch-pan-y"
      >
        {children}
      </button>
      {ghost &&
        createPortal(
          <div aria-hidden="true" className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2" style={{ left: ghost.x, top: ghost.y }}>
            {ghostContent ?? <img src={image} alt="" className="w-20 drop-shadow-xl" />}
          </div>,
          document.body,
        )}
    </>
  )
}
