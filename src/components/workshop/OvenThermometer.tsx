import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { BAKE_LIMITS } from '../../data/pizzaWorkshop'

interface Props {
  /** Seçili sıcaklık (°C). */
  value: number
  onChange: (temperature: number) => void
  disabled?: boolean
}

const CENTER = { x: 100, y: 112 }
/** Kadranın başladığı ve bittiği açılar (saat yönünde, tepeden): sol alttan sağ alta. */
const START_ANGLE = -135
const END_ANGLE = 135
const SCALE_MIN = 50
const SCALE_MAX = 300
const STEP = 10

const angleOf = (temperature: number) => START_ANGLE + ((temperature - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * (END_ANGLE - START_ANGLE)
const clamp = (temperature: number) =>
  Math.min(BAKE_LIMITS.maxTemperature, Math.max(BAKE_LIMITS.minTemperature, Math.round(temperature / STEP) * STEP))

const point = (angle: number, radius: number) => {
  const radians = (angle * Math.PI) / 180
  return { x: CENTER.x + Math.sin(radians) * radius, y: CENTER.y - Math.cos(radians) * radius }
}

/** İki açı arasında kadranın kenarına yay çizer. */
const arc = (from: number, to: number, radius: number) => {
  const start = point(from, radius)
  const end = point(to, radius)
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${end.x} ${end.y}`
}

/** Fırın termometresi: ibre çevrilerek fırının sıcaklığı seçilir. */
export default function OvenThermometer({ value, onChange, disabled = false }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  function pick(event: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((event.clientX - rect.left) / rect.width) * 200 - CENTER.x
    const y = ((event.clientY - rect.top) / rect.height) * 230 - CENTER.y
    const angle = (Math.atan2(x, -y) * 180) / Math.PI
    // Kadranın altındaki boşlukta, imlecin hangi uca daha yakın olduğuna göre en düşük veya en yüksek değer seçilir.
    const bounded = Math.min(END_ANGLE, Math.max(START_ANGLE, angle))
    onChange(clamp(SCALE_MIN + ((bounded - START_ANGLE) / (END_ANGLE - START_ANGLE)) * (SCALE_MAX - SCALE_MIN)))
  }

  function handleKey(event: KeyboardEvent<SVGSVGElement>) {
    const steps: Record<string, number> = { ArrowUp: STEP, ArrowRight: STEP, ArrowDown: -STEP, ArrowLeft: -STEP, PageUp: 50, PageDown: -50 }
    if (event.key in steps) {
      event.preventDefault()
      onChange(clamp(value + steps[event.key]))
    }
  }

  const labels = [50, 100, 150, 200, 250, 300]

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        ref={svgRef}
        viewBox="0 0 200 230"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label="Fırın sıcaklığı"
        aria-valuemin={BAKE_LIMITS.minTemperature}
        aria-valuemax={BAKE_LIMITS.maxTemperature}
        aria-valuenow={value}
        aria-valuetext={`${value} derece`}
        aria-disabled={disabled}
        onKeyDown={disabled ? undefined : handleKey}
        onPointerDown={(event) => {
          if (disabled) return
          dragging.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
          pick(event)
        }}
        onPointerMove={(event) => dragging.current && pick(event)}
        onPointerUp={() => (dragging.current = false)}
        className={`w-32 touch-none select-none drop-shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-tomato/40 sm:w-40 lg:h-[19vh] lg:w-auto ${disabled ? '' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <defs>
          <linearGradient id="thermo-steel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f5f6" />
            <stop offset="0.45" stopColor="#b9bec4" />
            <stop offset="0.7" stopColor="#e6e8ea" />
            <stop offset="1" stopColor="#8f959c" />
          </linearGradient>
        </defs>
        {/* Askı ve ayak */}
        <rect x="80" y="2" width="40" height="26" rx="8" fill="url(#thermo-steel)" />
        <path d="M40 200 h120 l14 26 h-148 z" fill="url(#thermo-steel)" />
        {/* Gövde ve kadran */}
        <circle cx={CENTER.x} cy={CENTER.y} r="92" fill="url(#thermo-steel)" />
        <circle cx={CENTER.x} cy={CENTER.y} r="80" fill="#fdfdfb" stroke="#9aa0a6" strokeWidth="1.5" />
        {/* Renkli bant: düşük sıcaklık mavi, yüksek sıcaklık kırmızı */}
        <path d={arc(angleOf(50), angleOf(100), 66)} stroke="#3b6fd8" strokeWidth="9" fill="none" />
        <path d={arc(angleOf(100), angleOf(250), 66)} stroke="#d6d8db" strokeWidth="9" fill="none" />
        <path d={arc(angleOf(250), angleOf(300), 66)} stroke="#d8323a" strokeWidth="9" fill="none" />
        {Array.from({ length: (SCALE_MAX - SCALE_MIN) / STEP + 1 }, (_, index) => {
          const temperature = SCALE_MIN + index * STEP
          const long = temperature % 50 === 0
          const outer = point(angleOf(temperature), 71)
          const inner = point(angleOf(temperature), long ? 58 : 62)
          return <line key={temperature} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="#2b2b2b" strokeWidth={long ? 2 : 1} />
        })}
        {labels.map((temperature) => {
          const position = point(angleOf(temperature), 46)
          return (
            <text key={temperature} x={position.x} y={position.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2b2b2b">
              {temperature}
            </text>
          )
        })}
        <text x={CENTER.x} y={CENTER.y + 34} textAnchor="middle" fontSize="12" fontWeight="800" letterSpacing="1" fill="#2b2b2b">
          FIRIN
        </text>
        <text x={CENTER.x} y={CENTER.y + 46} textAnchor="middle" fontSize="8" fontWeight="600" letterSpacing="1" fill="#555">
          °C
        </text>
        {/* İbre */}
        <g transform={`rotate(${angleOf(value)} ${CENTER.x} ${CENTER.y})`}>
          <path d={`M${CENTER.x - 3.5} ${CENTER.y + 14} L${CENTER.x} ${CENTER.y - 70} L${CENTER.x + 3.5} ${CENTER.y + 14} Z`} fill="#e3262f" />
          <circle cx={CENTER.x} cy={CENTER.y} r="6" fill="#c9a24a" stroke="#8c6d22" strokeWidth="1" />
        </g>
      </svg>
      <p className="font-display text-2xl font-bold lg:text-xl" aria-hidden="true">
        {value} °C
      </p>
    </div>
  )
}
