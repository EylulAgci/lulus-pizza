/**
 * Fırının arkasındaki odun ateşini canlandırır: alevler titrer, közler parlayıp söner, kıvılcımlar yükselir.
 * Konumlar fırın görseline göredir (odunlar yaklaşık %40-%62 arasında, %14-%24 yüksekliğinde).
 * `strong` verilirse (pizza pişerken) ateş daha canlı yanar.
 */
const FLAMES = [
  { left: 41, size: 7, duration: 0.7, delay: 0 },
  { left: 46, size: 9, duration: 0.9, delay: -0.3 },
  { left: 50, size: 11, duration: 0.8, delay: -0.5 },
  { left: 54, size: 9, duration: 0.65, delay: -0.2 },
  { left: 58, size: 7, duration: 0.85, delay: -0.6 },
]

const EMBERS = Array.from({ length: 9 }, (_, index) => ({
  left: 40 + ((index * 23) % 24),
  duration: 1.6 + (index % 4) * 0.35,
  delay: -index * 0.45,
  drift: ((index % 3) - 1) * 12,
}))

export default function OvenFire({ strong = false }: { strong?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Közlerin sıcak parıltısı */}
      <div
        className="absolute rounded-full"
        style={{
          left: '30%',
          top: '6%',
          width: '40%',
          height: '24%',
          background: 'radial-gradient(ellipse at 50% 60%, rgba(255,170,60,0.75), rgba(255,90,20,0.25) 45%, transparent 70%)',
          mixBlendMode: 'screen',
          opacity: strong ? 1 : 0.7,
          animation: `fire-flicker ${strong ? 0.6 : 1.1}s ease-in-out infinite`,
        }}
      />
      {/* Odunların üstünde titreyen alevler */}
      {FLAMES.map((flame, index) => (
        <span
          key={index}
          className="absolute origin-bottom"
          style={{
            left: `${flame.left}%`,
            top: `${22 - flame.size * (strong ? 1.25 : 1)}%`,
            width: `${flame.size * 0.6}%`,
            height: `${flame.size * (strong ? 1.25 : 1)}%`,
            marginLeft: `-${flame.size * 0.3}%`,
            borderRadius: '50% 50% 40% 40% / 70% 70% 30% 30%',
            background: 'radial-gradient(ellipse at 50% 80%, #fff3b0 0%, #ffb347 35%, rgba(255,90,20,0.8) 60%, transparent 75%)',
            filter: 'blur(1.5px)',
            mixBlendMode: 'screen',
            animation: `fire-flicker ${flame.duration}s ease-in-out ${flame.delay}s infinite`,
          }}
        />
      ))}
      {/* Yükselip sönen kıvılcımlar (üstten bakıldığı için fırının içine doğru savrulur) */}
      {EMBERS.map((ember, index) => (
        <span
          key={index}
          className="absolute h-1 w-1 rounded-full bg-amber-300 shadow-[0_0_6px_2px_rgba(255,160,40,0.8)]"
          style={{
            left: `${ember.left}%`,
            top: '20%',
            ['--drift' as string]: `${ember.drift}px`,
            animation: `ember-rise ${ember.duration}s ease-out ${ember.delay}s infinite`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  )
}
