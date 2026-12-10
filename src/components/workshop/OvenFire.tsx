import type { CSSProperties } from 'react'

/** Fırın ağzındaki boşluğun görseldeki yeri (%): yatay orta, üst ve alt kenar, genişlik. */
export interface OvenMouth {
  x: number
  top: number
  bottom: number
  width: number
}

/** Ağızdan dışarı savrulan kıvılcımlar: her biri farklı yöne, farklı uzaklığa ve gecikmeyle uçar. */
const SPARKS = Array.from({ length: 44 }, (_, index) => {
  const angle = ((index * 47) % 150) - 75
  const distance = 120 + ((index * 37) % 220)
  return {
    start: ((index * 29) % 90) / 100 - 0.45,
    dx: Math.sin((angle * Math.PI) / 180) * distance,
    dy: Math.cos((angle * Math.PI) / 180) * distance,
    size: 5 + (index % 4) * 2.5,
    duration: 1.1 + ((index * 13) % 9) / 10,
    delay: ((index * 17) % 20) / 10,
  }
})

/**
 * Pizza pişerken: fırının ağzından taşan kırmızı ışık ve savrulan kıvılcımlar.
 * Fırın sahnesinin üstüne çizilir.
 */
export function OvenHeat({ mouth }: { mouth: OvenMouth }) {
  const height = mouth.bottom - mouth.top
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute rounded-full"
        style={{
          left: `${mouth.x - mouth.width * 0.85}%`,
          top: `${mouth.top - height * 0.3}%`,
          width: `${mouth.width * 1.7}%`,
          height: `${height * 2.2}%`,
          background: 'radial-gradient(ellipse at 50% 60%, rgba(255,90,30,0.85), rgba(220,30,10,0.45) 40%, transparent 70%)',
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
              boxShadow: '0 0 10px 4px rgba(255,110,25,0.95), 0 0 22px 8px rgba(220,40,10,0.5)',
              '--dx': `${spark.dx}px`,
              '--dy': `${spark.dy}px`,
              animation: `spark-out ${spark.duration}s ease-out ${spark.delay}s infinite`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
