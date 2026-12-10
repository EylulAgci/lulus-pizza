import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { BAKE_LIMITS } from '../../data/pizzaWorkshop'

interface Props {
  /** Seçili dakika. */
  value: number
  onChange: (minutes: number) => void
  /** Pişerken kalan süre; verilirse ibre bunu gösterir ve kadran kilitlenir. */
  remaining?: number | null
}

const CENTER = { x: 100, y: 106 }
const clamp = (minutes: number) => Math.min(BAKE_LIMITS.maxMinutes, Math.max(BAKE_LIMITS.minMinutes, minutes))

/** Mutfak zamanlayıcısı: ibreyi çevirerek veya ok tuşlarıyla pişme süresi seçilir. */
export default function KitchenTimer({ value, onChange, remaining = null }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const locked = remaining !== null
  const shown = locked ? remaining : value

  function pick(event: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((event.clientX - rect.left) / rect.width) * 200 - CENTER.x
    const y = ((event.clientY - rect.top) / rect.height) * 200 - CENTER.y
    // Saat yönünde, tepeden (0) başlayan açı.
    const angle = (Math.atan2(x, -y) * 180) / Math.PI
    const minutes = Math.round(((angle + 360) % 360) / 6)
    onChange(clamp(minutes === 0 ? 60 : minutes))
  }

  function handleKey(event: KeyboardEvent<SVGSVGElement>) {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }
    if (event.key in steps) {
      event.preventDefault()
      onChange(clamp(value + steps[event.key]))
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        role="slider"
        tabIndex={locked ? -1 : 0}
        aria-label="Pişme süresi"
        aria-valuemin={BAKE_LIMITS.minMinutes}
        aria-valuemax={BAKE_LIMITS.maxMinutes}
        aria-valuenow={Math.round(shown)}
        aria-valuetext={`${Math.round(shown)} dakika`}
        aria-disabled={locked}
        onKeyDown={locked ? undefined : handleKey}
        onPointerDown={(event) => {
          if (locked) return
          dragging.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
          pick(event)
        }}
        onPointerMove={(event) => dragging.current && pick(event)}
        onPointerUp={() => (dragging.current = false)}
        className={`w-32 touch-none select-none rounded-[2rem] drop-shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-tomato/40 sm:w-40 lg:h-[16vh] lg:w-auto ${locked ? '' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <rect x="0" y="0" width="200" height="200" rx="40" fill="#c2412d" />
        <rect x="9" y="9" width="182" height="182" rx="32" fill="#f4ead6" />
        {Array.from({ length: 60 }, (_, index) => {
          const long = index % 5 === 0
          const angle = (index * 6 * Math.PI) / 180
          const outer = 82
          const inner = long ? 73 : 77
          return (
            <line
              key={index}
              x1={CENTER.x + Math.sin(angle) * inner}
              y1={CENTER.y - Math.cos(angle) * inner}
              x2={CENTER.x + Math.sin(angle) * outer}
              y2={CENTER.y - Math.cos(angle) * outer}
              stroke="#c2412d"
              strokeWidth={long ? 2 : 1}
            />
          )
        })}
        {Array.from({ length: 12 }, (_, index) => {
          const angle = (index * 30 * Math.PI) / 180
          return (
            <text
              key={index}
              x={CENTER.x + Math.sin(angle) * 62}
              y={CENTER.y - Math.cos(angle) * 62 + 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#c2412d"
            >
              {index * 5}
            </text>
          )
        })}
        <path d="M100 13 l6 8 h-12 z" fill="#c2412d" />
        {/* Geçiş animasyonu yok: ibre 60'tan 1'e geçerken geriye doğru tam tur dönmesin. */}
        <g transform={`rotate(${shown * 6} ${CENTER.x} ${CENTER.y})`}>
          <path d="M100 40 C107 62 118 88 118 106 A18 18 0 0 1 82 106 C82 88 93 62 100 40 Z" fill="#efe2c6" stroke="#d6c29c" strokeWidth="1.5" />
          <circle cx={CENTER.x} cy={CENTER.y} r="24" fill="#efe2c6" stroke="#d6c29c" strokeWidth="1.5" />
          <circle cx={CENTER.x} cy={CENTER.y} r="4" fill="#d6c29c" />
        </g>
      </svg>
      <p className="font-display text-2xl font-bold lg:text-xl" aria-hidden="true">
        {Math.ceil(shown)} dk
      </p>
    </div>
  )
}
