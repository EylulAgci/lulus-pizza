import type { ReactNode } from 'react'
import { PRESETS, presetToppings } from '../../data/pizzaWorkshop'
import Plate from './Plate'

const line = (path: ReactNode, className = 'h-16 w-16') => (
  <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {path}
  </svg>
)

const ICONS = {
  slice: <path d="M8 12c10-6 22-6 32 0L24 42z M8 12c10-5 22-5 32 0 M19 18h.01 M28 22h.01 M23 30h.01" />,
  oven: <path d="M6 30c0-10 8-18 18-18s18 8 18 18v8H6z M17 38v-6a7 7 0 0 1 14 0v6 M4 38h40 M24 12V8" />,
  basil: <path d="M24 42V20 M24 28c-8 0-12-6-12-12 7 0 12 4 12 12z M24 22c6 0 10-5 10-10-6 0-10 4-10 10z" />,
  cutter: <path d="M14 34a8 8 0 1 0 0-.01z M20 28l18-18 M34 8l6 6" />,
  pin: <path d="M10 30l20-20 8 8-20 20z M6 34l4-4 M38 14l4-4" />,
  hat: <path d="M14 30v8h20v-8 M14 30a8 8 0 0 1-2-15 9 9 0 0 1 12-6 9 9 0 0 1 12 6 8 8 0 0 1-2 15z" />,
}

/** Renkli kutucuklardan oluşan, afiş gibi bir ızgara: el yazısı, damga, çizgi ikonlar ve tabaklar. */
export default function BentoGrid() {
  const tile = 'relative overflow-hidden rounded-3xl'
  return (
    <section aria-label="Lulu's mutfağından" className="bg-forest px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:gap-4 lg:grid-cols-5">
        <div className={`${tile} col-span-2 flex items-center justify-between bg-chili px-8 text-flour`}>
          <p className="font-script text-7xl font-bold sm:text-8xl">ısırık al.</p>
          {line(ICONS.cutter, 'h-14 w-14 shrink-0 rotate-12')}
        </div>
        <div className={`${tile} grid place-items-center bg-saffron`}>
          <Plate toppings={presetToppings(PRESETS[5])} className="w-[82%] max-w-[10rem] translate-y-4" />
        </div>
        <div className={`${tile} grid grid-cols-3 place-items-center bg-sprout p-4 text-forest`}>
          {[ICONS.slice, ICONS.basil, ICONS.pin, ICONS.oven, ICONS.hat, ICONS.cutter].map((path, index) => (
            <span key={index}>{line(path, 'h-9 w-9')}</span>
          ))}
        </div>
        <div className={`${tile} row-span-2 bg-chili p-5`}>
          <p className="font-hero relative z-10 text-2xl leading-[1.08] font-black text-flour uppercase xl:text-3xl">
            Bir dilim, sonra bir dilim daha, bir dilim daha.
          </p>
          <span aria-hidden="true" className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-forest/80" />
        </div>
        <div className={`${tile} grid place-items-center bg-wheat text-forest`}>
          {/* Yuvarlak damga: kenarında dönen yazı, ortasında el yazısıyla L */}
          <svg viewBox="0 0 120 120" className="h-[85%] animate-[spin_24s_linear_infinite] motion-reduce:animate-none" aria-hidden="true">
            <defs>
              <path id="stamp-circle" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
            </defs>
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <text fontSize="11" fontWeight="700" letterSpacing="2" fill="currentColor">
              <textPath href="#stamp-circle">TAŞ FIRIN • TAZE HAMUR •</textPath>
            </text>
          </svg>
          <span className="font-script absolute text-5xl font-bold text-forest">L</span>
        </div>
        <div className={`${tile} grid place-items-center bg-sprout text-forest`}>{line(ICONS.oven, 'h-20 w-20')}</div>
        <div className={`${tile} grid place-items-center bg-[#2a4a23]`}>
          <span className="font-script text-9xl leading-none font-bold text-chili">L</span>
        </div>
        <div className={`${tile} grid place-items-center bg-peach text-forest`}>{line(ICONS.basil, 'h-20 w-20 -rotate-12')}</div>
      </div>
    </section>
  )
}
