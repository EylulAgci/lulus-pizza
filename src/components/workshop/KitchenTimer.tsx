import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { BAKE_LIMITS, workshopImage } from '../../data/pizzaWorkshop'

interface Props {
  /** Seçili dakika. */
  value: number
  onChange: (minutes: number) => void
  /** Pişerken kalan süre; verilirse ibre bunu gösterir ve kadran kilitlenir. */
  remaining?: number | null
}

/** Görseldeki boş kadranın yeri: merkez ve yarıçap, görsel genişliğine göre %. */
const FACE = { x: 49.6, y: 49.5, radius: 35 }
const clamp = (minutes: number) => Math.min(BAKE_LIMITS.maxMinutes, Math.max(BAKE_LIMITS.minMinutes, minutes))

/**
 * Mutfak zamanlayıcısı: kırmızı plastik gövde bir fotoğraftır; rakamlar, çizgiler ve çevrilen düğme kadranın üstüne çizilir.
 * Düğme sürüklenerek veya ok tuşlarıyla pişme süresi seçilir.
 */
export default function KitchenTimer({ value, onChange, remaining = null }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const locked = remaining !== null
  const shown = locked ? remaining : value

  function pick(event: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = event.clientX - (rect.left + rect.width / 2)
    const y = event.clientY - (rect.top + rect.height / 2)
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
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-36 drop-shadow-[0_10px_14px_rgba(0,0,0,0.55)] sm:w-44 lg:w-[19vh]">
        <img src={workshopImage('zamanlayici-govde')} alt="" draggable={false} className="w-full select-none" />
        <svg
          ref={svgRef}
          viewBox="-100 -100 200 200"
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
          className={`absolute touch-none select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-tomato/50 ${locked ? '' : 'cursor-grab active:cursor-grabbing'}`}
          style={{ left: `${FACE.x - FACE.radius}%`, top: `${FACE.y - FACE.radius}%`, width: `${FACE.radius * 2}%`, height: `${FACE.radius * 2}%` }}
        >
          <defs>
            <radialGradient id="timer-knob" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#fffaf0" />
              <stop offset="0.6" stopColor="#efe3c8" />
              <stop offset="1" stopColor="#cdb88f" />
            </radialGradient>
            <radialGradient id="timer-glass" cx="0.3" cy="0.2" r="0.7">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <filter id="timer-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#5a3a1a" floodOpacity="0.45" />
            </filter>
          </defs>
          {Array.from({ length: 60 }, (_, index) => {
            const long = index % 5 === 0
            const angle = (index * 6 * Math.PI) / 180
            const outer = 92
            const inner = long ? 80 : 86
            return (
              <line
                key={index}
                x1={Math.sin(angle) * inner}
                y1={-Math.cos(angle) * inner}
                x2={Math.sin(angle) * outer}
                y2={-Math.cos(angle) * outer}
                stroke="#b8321f"
                strokeWidth={long ? 3 : 1.4}
              />
            )
          })}
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index * 30 * Math.PI) / 180
            return (
              <text key={index} x={Math.sin(angle) * 67} y={-Math.cos(angle) * 67 + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#b8321f">
                {index * 5}
              </text>
            )
          })}
          {/* Geçiş animasyonu yok: ibre 60'tan 1'e geçerken geriye doğru tam tur dönmesin. */}
          <g transform={`rotate(${shown * 6})`} filter="url(#timer-shadow)">
            <path d="M0 -80 C8.5 -53 21 -22 21 0 A21 21 0 0 1 -21 0 C-21 -22 -8.5 -53 0 -80 Z" fill="url(#timer-knob)" stroke="#c9b68c" strokeWidth="1.5" />
            <circle r="27" fill="url(#timer-knob)" stroke="#c9b68c" strokeWidth="1.5" />
            <circle r="4" fill="#c9b68c" />
          </g>
          {/* Camın yansıması */}
          <circle r="99" fill="url(#timer-glass)" pointerEvents="none" />
        </svg>
      </div>
      <p className="font-display text-2xl font-bold lg:text-xl" aria-hidden="true">
        {Math.ceil(shown)} dk
      </p>
    </div>
  )
}
