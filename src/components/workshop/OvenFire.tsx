import type { CSSProperties } from 'react'

/** Fırın ağzındaki boşluğun görseldeki yeri (%): yatay orta, üst ve alt kenar, genişlik. */
export interface OvenMouth {
  x: number
  top: number
  bottom: number
  width: number
}

const FLAMES = [
  { offset: -0.32, size: 0.7 },
  { offset: -0.14, size: 1 },
  { offset: 0.04, size: 0.85 },
  { offset: 0.22, size: 1.1 },
  { offset: 0.38, size: 0.65 },
]

const SMOKE = [0, 1, 2, 3]

/** Alevin yeri; ucu aşağı bakar, yani fırının ağzından dışarı taşar. */
const flamePosition = (left: number, top: number, width: number, height: number): CSSProperties => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
  marginLeft: `-${width / 2}%`,
  transform: 'rotate(180deg)',
})

/** Damla biçimli alevin kendisi: çekirdeği sarı, kenarlara doğru kırmızı. */
const flameShape: CSSProperties = {
  clipPath: 'polygon(50% 0%, 66% 30%, 86% 58%, 92% 80%, 76% 96%, 50% 100%, 24% 96%, 8% 80%, 14% 58%, 34% 30%)',
  background: 'radial-gradient(ellipse at 50% 85%, #ffe28a 0%, #ff8a1f 18%, #e8361a 42%, rgba(185,20,10,0.85) 66%, rgba(150,10,5,0) 88%)',
  filter: 'blur(7px)',
  mixBlendMode: 'screen',
  transformOrigin: '50% 100%',
}

/** Ağzın arkasında görünen fırın içi: közlerle aydınlanan sıcak taban. */
export function OvenInterior({ mouth, strong = false }: { mouth: OvenMouth; strong?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="absolute"
      style={{
        left: `${mouth.x - mouth.width / 2 - 1}%`,
        top: `${mouth.top - 6}%`,
        width: `${mouth.width + 2}%`,
        height: `${mouth.bottom - mouth.top + 7}%`,
        background: 'radial-gradient(ellipse at 50% 20%, #ffb347 0%, #e2541b 30%, #6b1d0b 70%, #2a0c06 100%)',
        animation: `glow ${strong ? 0.8 : 1.6}s ease-in-out infinite`,
      }}
    />
  )
}

/**
 * Pizza pişerken: fırının ağzından dışarı taşan kırmızı ışık ve alevler, bacadan yükselen duman.
 * Fırın görselinin üstüne çizilir.
 */
export function OvenHeat({ mouth, chimney }: { mouth: OvenMouth; chimney: { x: number; y: number } }) {
  const height = mouth.bottom - mouth.top
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute rounded-full"
        style={{
          left: `${mouth.x - mouth.width * 0.85}%`,
          top: `${mouth.top - height * 0.6}%`,
          width: `${mouth.width * 1.7}%`,
          height: `${height * 2.6}%`,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(255,70,25,0.7), rgba(200,25,10,0.3) 45%, transparent 70%)',
          mixBlendMode: 'screen',
          animation: 'fire-flicker 0.8s ease-in-out infinite',
        }}
      />
      {FLAMES.map((flame, index) => (
        <span key={index} className="absolute" style={flamePosition(mouth.x + flame.offset * mouth.width * 0.8, mouth.top + height * 0.35, mouth.width * 0.34, height * 1.4 * flame.size)}>
          <span className="block h-full w-full" style={{ ...flameShape, animation: `fire-flicker ${0.5 + index * 0.09}s ease-in-out ${-index * 0.17}s infinite` }} />
        </span>
      ))}
      {SMOKE.map((index) => (
        <span
          key={index}
          className="absolute h-[7%] w-[7%] rounded-full bg-zinc-200/50 blur-md"
          style={{ left: `${chimney.x - 3.5}%`, top: `${chimney.y - 3.5}%`, animation: `steam 2.4s ease-out ${index * 0.6}s infinite` }}
        />
      ))}
    </div>
  )
}
