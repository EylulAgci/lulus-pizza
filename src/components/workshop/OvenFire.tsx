import type { CSSProperties } from 'react'

/** Fırın ağzının görseldeki yeri (%): yatay orta, kemerin tepesi, taban çizgisi ve genişlik. */
export interface OvenMouth {
  x: number
  top: number
  floor: number
  width: number
}

/** Alevlerin yatay konumu (ağız genişliğine göre) ve boyları; farklı boylar daha doğal görünür. */
const FLAMES = [
  { offset: -0.3, size: 0.7 },
  { offset: -0.12, size: 1 },
  { offset: 0.05, size: 0.85 },
  { offset: 0.22, size: 1.1 },
  { offset: 0.36, size: 0.6 },
]
const EMBERS = Array.from({ length: 10 }, (_, index) => ({
  offset: ((index * 37) % 100) / 100 - 0.5,
  duration: 1.4 + (index % 4) * 0.3,
  delay: -index * 0.37,
  drift: ((index % 3) - 1) * 14,
}))

const flameStyle = (left: number, bottom: number, width: number, height: number, duration: number, delay: number): CSSProperties => ({
  left: `${left}%`,
  top: `${bottom - height}%`,
  width: `${width}%`,
  height: `${height}%`,
  marginLeft: `-${width / 2}%`,
  // Damla biçimi: altı yuvarlak, ucu sivri; çekirdeği sarı, kenarlara doğru kırmızı.
  clipPath: 'polygon(50% 0%, 66% 30%, 86% 58%, 92% 80%, 76% 96%, 50% 100%, 24% 96%, 8% 80%, 14% 58%, 34% 30%)',
  background: 'radial-gradient(ellipse at 50% 85%, #fff0a8 0%, #ffb02e 22%, #f2541b 48%, rgba(190,25,10,0.85) 70%, rgba(150,10,5,0) 90%)',
  filter: 'blur(3px)',
  mixBlendMode: 'screen',
  animation: `fire-flicker ${duration}s ease-in-out ${delay}s infinite`,
})

/** Fırının içi: ağzın arkasında duran, közlerle aydınlanan karanlık boşluk ve arkada yanan odun ateşi. */
export function OvenInterior({ mouth }: { mouth: OvenMouth }) {
  const height = mouth.floor - mouth.top
  return (
    <div
      aria-hidden="true"
      className="absolute"
      style={{
        left: `${mouth.x - mouth.width / 2 - 1}%`,
        top: `${mouth.top - 1}%`,
        width: `${mouth.width + 2}%`,
        height: `${height + 2}%`,
        background: 'radial-gradient(ellipse at 50% 70%, #ffb347 0%, #e2541b 22%, #6b1d0b 55%, #1a0805 100%)',
      }}
    >
      {FLAMES.slice(1, 4).map((flame, index) => (
        <span key={index} className="absolute origin-bottom" style={flameStyle(50 + flame.offset * 70, 64, 26, 34 * flame.size, 0.7 + index * 0.1, -index * 0.25)} />
      ))}
    </div>
  )
}

/**
 * Pizza pişerken fırının ağzından taşan kırmızı sıcak ışık, ağzın kemerinden dışarı vuran alevler ve yükselen kıvılcımlar.
 * Fırın görselinin üstüne çizilir.
 */
export function MouthFire({ mouth }: { mouth: OvenMouth }) {
  const height = mouth.floor - mouth.top
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute rounded-full"
        style={{
          left: `${mouth.x - mouth.width}%`,
          top: `${mouth.top - height * 0.9}%`,
          width: `${mouth.width * 2}%`,
          height: `${height * 2.6}%`,
          background: 'radial-gradient(ellipse at 50% 55%, rgba(255,60,20,0.7), rgba(200,25,10,0.35) 40%, transparent 70%)',
          mixBlendMode: 'screen',
          animation: 'fire-flicker 0.8s ease-in-out infinite',
        }}
      />
      {/* Kemerin iç kenarından dışarı taşan alevler */}
      {FLAMES.map((flame, index) => (
        <span
          key={index}
          className="absolute origin-bottom"
          style={flameStyle(
            mouth.x + flame.offset * mouth.width * 0.85,
            mouth.top + height * 0.3,
            mouth.width * 0.22,
            height * 0.62 * flame.size,
            0.5 + index * 0.09,
            -index * 0.17,
          )}
        />
      ))}
      {EMBERS.map((ember, index) => (
        <span
          key={index}
          className="absolute h-1 w-1 rounded-full bg-amber-300 shadow-[0_0_6px_2px_rgba(255,140,40,0.85)]"
          style={{
            left: `${mouth.x + ember.offset * mouth.width}%`,
            top: `${mouth.top + height * 0.2}%`,
            ['--drift' as string]: `${ember.drift}px`,
            animation: `ember-up ${ember.duration}s ease-out ${ember.delay}s infinite`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  )
}
