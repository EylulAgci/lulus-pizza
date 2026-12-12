import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatPrice, pizzaPrice, PRESETS, presetToppings } from '../../data/pizzaWorkshop'
import Plate from './Plate'

const AUTO_MS = 3800

/**
 * Tabaklar ekranın altında bir yay üzerinde durur: ortadaki büyük ve öndedir, iki yandakiler kenarlardan taşar.
 * Her geçişte tabaklar bir sıra kayar ve arka plan, ortadaki pizzanın rengine döner.
 */
const SLOTS: Record<number, { left: string; top: string; width: string; z: number; opacity: number }> = {
  [-2]: { left: '-40%', top: '70%', width: '26%', z: 0, opacity: 0 },
  [-1]: { left: '-6%', top: '56%', width: '30%', z: 10, opacity: 1 },
  0: { left: '31%', top: '36%', width: '38%', z: 20, opacity: 1 },
  1: { left: '76%', top: '56%', width: '30%', z: 10, opacity: 1 },
  2: { left: '114%', top: '70%', width: '26%', z: 0, opacity: 0 },
}
/** Telefonda yazı daha kısa kalır; tabaklar büyür ve yanlardakiler ekranın dışına daha çok taşar. */
const MOBILE_SLOTS: typeof SLOTS = {
  [-2]: { left: '-120%', top: '46%', width: '50%', z: 0, opacity: 0 },
  [-1]: { left: '-42%', top: '40%', width: '56%', z: 10, opacity: 1 },
  0: { left: '13%', top: '30%', width: '74%', z: 20, opacity: 1 },
  1: { left: '86%', top: '40%', width: '56%', z: 10, opacity: 1 },
  2: { left: '170%', top: '46%', width: '50%', z: 0, opacity: 0 },
}
const MOBILE_QUERY = '(max-width: 767px)'

export default function HeroCarousel() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  const count = PRESETS.length
  const current = PRESETS[active]

  // Kendiliğinden döner; fare üstündeyken veya hareket azaltma tercih edildiyse durur.
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setActive((index) => (index + 1) % count), AUTO_MS)
    return () => window.clearInterval(id)
  }, [paused, count])

  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const go = (step: number) => setActive((index) => (index + step + count) % count)
  const textColor = current.light ? 'text-flour' : 'text-forest'

  return (
    <section
      aria-roledescription="karusel"
      aria-label="Menüden pizzalar"
      className="relative h-[34rem] overflow-hidden transition-colors duration-700 md:h-[max(38rem,min(100svh,62vw))]"
      style={{ backgroundColor: current.color }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Arka planda yarı saydam yaprak lekeleri */}
      <span aria-hidden="true" className="absolute top-[30%] -left-[6%] h-[40vw] w-[40vw] rounded-full bg-forest/10" />
      <span aria-hidden="true" className="absolute -right-[8%] bottom-[-10%] h-[34vw] w-[34vw] rounded-full bg-forest/10" />

      <h1
        className={`font-hero relative px-[2vw] pt-24 text-center text-[min(33vw,58svh)] leading-[0.82] font-black tracking-[-0.04em] transition-colors duration-700 md:pt-16 ${textColor}`}
      >
        Lulu&apos;s.
      </h1>

      {PRESETS.map((preset, index) => {
        // Etkin pizzaya göre bu tabağın yay üzerindeki yeri (-2 ile 2 arası; diğerleri görünmez).
        let offset = index - active
        if (offset > count / 2) offset -= count
        if (offset < -count / 2) offset += count
        const slot = (mobile ? MOBILE_SLOTS : SLOTS)[Math.max(-2, Math.min(2, offset))]
        return (
          <div
            key={preset.id}
            aria-hidden={offset !== 0}
            className="absolute transition-all duration-700 ease-[cubic-bezier(.6,.05,.25,1)]"
            style={{ left: slot.left, top: slot.top, width: slot.width, zIndex: slot.z, opacity: slot.opacity }}
          >
            <Plate toppings={presetToppings(preset)} sauce={preset.sauce} />
          </div>
        )
      })}

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Önceki pizza"
        className="absolute top-[52%] left-4 z-30 grid h-11 w-11 place-items-center rounded-full bg-forest/80 text-flour shadow-lg backdrop-blur transition hover:bg-forest"
      >
        ←
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Sonraki pizza"
        className="absolute top-[52%] right-4 z-30 grid h-11 w-11 place-items-center rounded-full bg-forest/80 text-flour shadow-lg backdrop-blur transition hover:bg-forest"
      >
        →
      </button>

      {/* Ortadaki pizzanın adı ve fiyatı; tıklanınca oluşturucu bu pizzayla açılır. */}
      <div aria-live="polite" className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full bg-flour/95 py-2 pr-2 pl-5 whitespace-nowrap shadow-lg">
        <span className="font-hero text-lg font-bold text-forest">{current.name}</span>
        <span className="text-sm text-forest/70">{formatPrice(pizzaPrice({ ...current, toppings: presetToppings(current) }))}</span>
        <Link to={`/siparis/olustur?hazir=${current.id}`} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-flour transition hover:bg-forest/85">
          Bununla başla →
        </Link>
      </div>
    </section>
  )
}
