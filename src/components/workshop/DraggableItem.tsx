import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  label: string
  image: string
  /** Bırakılınca çağrılır. Dokunuşta (sürüklemeden) nokta null olur. */
  onRelease: (point: { x: number; y: number } | null) => void
  disabled?: boolean
  children: ReactNode
}

const DRAG_THRESHOLD = 6

/**
 * Hem sürüklenebilen hem de tıklanabilen malzeme düğmesi.
 * Fare, dokunmatik ekran ve kalem aynı şekilde çalışır; klavyede Enter/Boşluk dokunuş sayılır.
 */
export default function DraggableItem({ label, image, onRelease, disabled, children }: Props) {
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
        disabled={disabled}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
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
        className="touch-none select-none disabled:cursor-not-allowed disabled:opacity-40"
      >
        {children}
      </button>
      {ghost &&
        createPortal(
          <img
            src={image}
            alt=""
            className="pointer-events-none fixed z-50 w-20 -translate-x-1/2 -translate-y-1/2 drop-shadow-xl"
            style={{ left: ghost.x, top: ghost.y }}
          />,
          document.body,
        )}
    </>
  )
}
