import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { BAKE_LIMITS, workshopImage } from '../../data/pizzaWorkshop'

interface Props {
  /** Seçili sıcaklık (°C). */
  value: number
  onChange: (temperature: number) => void
  disabled?: boolean
}

/** Görselin oranı ve boş kadranın yeri: merkez görsel genişliğine/yüksekliğine göre %, yarıçap genişliğe göre %. */
const IMAGE_RATIO = 600 / 691
const FACE = { x: 50, y: 51.5, radius: 32.5 }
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
  return { x: Math.sin(radians) * radius, y: -Math.cos(radians) * radius }
}

/** İki açı arasında kadranın kenarına yay çizer. */
const arc = (from: number, to: number, radius: number) => {
  const start = point(from, radius)
  const end = point(to, radius)
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${end.x} ${end.y}`
}

/**
 * Fırın termometresi: çelik gövde bir fotoğraftır; ölçek, rakamlar ve ibre kadranın üstüne çizilir.
 * İbre çevrilerek fırının sıcaklığı seçilir.
 */
export default function OvenThermometer({ value, onChange, disabled = false }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  function pick(event: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = event.clientX - (rect.left + rect.width / 2)
    const y = event.clientY - (rect.top + rect.height / 2)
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
  const size = FACE.radius * 2

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-36 drop-shadow-[0_10px_14px_rgba(0,0,0,0.55)] sm:w-44 lg:w-[19vh]">
        <img src={workshopImage('termometre-govde')} alt="" draggable={false} className="w-full select-none" />
        <svg
          ref={svgRef}
          viewBox="-100 -100 200 200"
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
          className={`absolute touch-none select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-tomato/50 ${disabled ? '' : 'cursor-grab active:cursor-grabbing'}`}
          style={{
            left: `${FACE.x - FACE.radius}%`,
            top: `${FACE.y - FACE.radius * IMAGE_RATIO}%`,
            width: `${size}%`,
            height: `${size * IMAGE_RATIO}%`,
          }}
        >
          <defs>
            <radialGradient id="thermo-glass" cx="0.3" cy="0.2" r="0.7">
              <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <filter id="thermo-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="2" dy="3" stdDeviation="2" floodColor="#000" floodOpacity="0.35" />
            </filter>
          </defs>
          {/* Renkli bant: düşük sıcaklık mavi, yüksek sıcaklık kırmızı */}
          <path d={arc(angleOf(50), angleOf(100), 82)} stroke="#3b6fd8" strokeWidth="11" fill="none" />
          <path d={arc(angleOf(100), angleOf(250), 82)} stroke="#d6d8db" strokeWidth="11" fill="none" />
          <path d={arc(angleOf(250), angleOf(300), 82)} stroke="#d8323a" strokeWidth="11" fill="none" />
          {Array.from({ length: (SCALE_MAX - SCALE_MIN) / STEP + 1 }, (_, index) => {
            const temperature = SCALE_MIN + index * STEP
            const long = temperature % 50 === 0
            const outer = point(angleOf(temperature), 89)
            const inner = point(angleOf(temperature), long ? 71 : 76)
            return <line key={temperature} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="#2b2b2b" strokeWidth={long ? 2.5 : 1.3} />
          })}
          {labels.map((temperature) => {
            const position = point(angleOf(temperature), 56)
            return (
              <text key={temperature} x={position.x} y={position.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#2b2b2b">
                {temperature}
              </text>
            )
          })}
          <text y="42" textAnchor="middle" fontSize="14" fontWeight="800" letterSpacing="1.5" fill="#2b2b2b">
            FIRIN
          </text>
          <text y="57" textAnchor="middle" fontSize="10" fontWeight="600" letterSpacing="1" fill="#555">
            °C
          </text>
          {/* İbre */}
          <g transform={`rotate(${angleOf(value)})`} filter="url(#thermo-shadow)">
            <path d="M-4 18 L0 -86 L4 18 Z" fill="#e3262f" />
            <circle r="8" fill="#c9a24a" stroke="#8c6d22" strokeWidth="1.2" />
          </g>
          {/* Camın yansıması */}
          <circle r="99" fill="url(#thermo-glass)" pointerEvents="none" />
        </svg>
      </div>
      <p className="font-display text-2xl font-bold lg:text-xl" aria-hidden="true">
        {value} °C
      </p>
    </div>
  )
}
