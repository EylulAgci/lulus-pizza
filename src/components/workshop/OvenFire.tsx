import type { CSSProperties } from 'react'

/** Fırın ağzındaki boşluğun görseldeki yeri (%): yatay orta, üst ve alt kenar, genişlik. */
export interface OvenMouth {
  x: number
  top: number
  bottom: number
  width: number
}

/** Ağızdan dışarı savrulan kıvılcımlar: her biri farklı yöne, farklı uzaklığa ve gecikmeyle uçar. */
const SPARKS = Array.from({ length: 22 }, (_, index) => {
  const angle = ((index * 47) % 140) - 70
  const distance = 60 + ((index * 37) % 90)
  return {
    start: ((index * 29) % 80) / 100 - 0.4,
    dx: Math.sin((angle * Math.PI) / 180) * distance,
    dy: Math.cos((angle * Math.PI) / 180) * distance,
    size: 3 + (index % 3) * 1.5,
    duration: 0.9 + ((index * 13) % 7) / 10,
    delay: ((index * 17) % 20) / 10,
  }
})

const SMOKE = [0, 1, 2, 3]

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
 * Pizza pişerken: fırının ağzından taşan kırmızı ışık ve savrulan kıvılcımlar, bacadan yükselen duman.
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
      {SPARKS.map((spark, index) => (
        <span
          key={index}
          className="absolute rounded-full"
          style={
            {
              left: `${mouth.x + spark.start * mouth.width}%`,
              top: `${mouth.bottom - height * 0.4}%`,
              width: spark.size,
              height: spark.size,
              background: '#ffd27a',
              boxShadow: '0 0 6px 2px rgba(255,120,30,0.9)',
              '--dx': `${spark.dx}px`,
              '--dy': `${spark.dy}px`,
              animation: `spark-out ${spark.duration}s ease-out ${spark.delay}s infinite`,
            } as CSSProperties
          }
        />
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
