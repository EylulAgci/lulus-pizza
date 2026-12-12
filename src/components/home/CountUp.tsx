import { useEffect, useRef, useState } from 'react'

interface Props {
  to: number
  suffix?: string
  /** Animasyon süresi (ms). */
  duration?: number
}

/** Ekrana girdiğinde sıfırdan hedef sayıya kadar sayan sayı. Hareket azaltma tercih edildiyse doğrudan sonucu gösterir. */
export default function CountUp({ to, suffix = '', duration = 1600 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  // Hareket azaltma tercih edildiyse sayı baştan son değerinde başlar ve animasyon hiç çalışmaz.
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [value, setValue] = useState(reduced ? to : 0)

  useEffect(() => {
    const node = ref.current
    if (!node || reduced) return
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          setValue(Math.round(to * (1 - Math.pow(1 - t, 3))))
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [to, duration, reduced])

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  )
}
