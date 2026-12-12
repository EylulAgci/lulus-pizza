import { useState } from 'react'
import { Link } from 'react-router'
import { formatPrice, pizzaPrice, PRESETS, presetToppings, type PizzaPreset } from '../../data/pizzaWorkshop'
import Plate from './Plate'

/** Etiket yazılarının rengi (açık renkli zemin üstünde okunabilsin diye koyu tonlar). */
const TAG_COLORS: Record<PizzaPreset['tag'], string> = { Vejetaryen: '#3f7a32', Etli: '#a5522a', Acılı: '#c2321b' }

const FILTERS: (PizzaPreset['tag'] | 'Tümü')[] = ['Tümü', 'Vejetaryen', 'Etli', 'Acılı']

/** Menüdeki hazır pizzalar; her biri oluşturucuyu o pizzayla açar ve orada istenildiği gibi değiştirilebilir. */
export default function MenuSection() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Tümü')
  const shown = filter === 'Tümü' ? PRESETS : PRESETS.filter((preset) => preset.tag === filter)

  return (
    <section id="menu" aria-labelledby="menu-title" className="scroll-mt-4 bg-flour px-4 py-16 sm:px-8 lg:px-[6vw]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="menu-title" className="font-hero text-5xl leading-tight font-black tracking-tight text-forest sm:text-6xl">
            Enfes <span className="font-script text-[1.15em] font-bold text-chili">menümüz.</span>
          </h2>
          <p className="mt-2 max-w-md text-forest/70">Altı hazır pizza. Birini seç, oluşturucuda dilediğin gibi değiştir ya da sıfırdan kendi pizzanı yap.</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Menüyü filtrele">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                filter === item ? 'border-forest bg-forest text-flour' : 'border-forest/30 text-forest hover:border-forest'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((preset) => {
          const accent = TAG_COLORS[preset.tag]
          return (
            <li
              key={preset.id}
              className="group flex flex-col rounded-[1.75rem] bg-[#f7efdc] p-3.5 shadow-[0_2px_0_rgba(28,51,23,0.06),0_10px_24px_-12px_rgba(28,51,23,0.35)] ring-1 ring-forest/5 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_2px_0_rgba(28,51,23,0.06),0_22px_36px_-14px_rgba(28,51,23,0.45)]"
            >
              {/* Renkli kare zemin üstünde, tahtadaki pizza */}
              <div className="grid aspect-[5/4] place-items-center overflow-hidden rounded-[1.25rem]" style={{ backgroundColor: preset.color }}>
                <Plate toppings={presetToppings(preset)} sauce={preset.sauce} className="w-[66%] transition duration-700 group-hover:scale-105 group-hover:rotate-[20deg]" />
              </div>
              <div className="flex flex-1 flex-col px-2 pt-4 pb-1">
                <p className="text-sm font-bold" style={{ color: accent }}>
                  {preset.tag}
                </p>
                <h3 className="font-hero mt-1 text-3xl leading-[1.05] font-black tracking-tight text-forest sm:text-[2.1rem]">{preset.name}</h3>
                <p className="mt-2 flex-1 text-base text-forest/70">{preset.description}</p>
                <div className="mt-5 flex items-center gap-3">
                  <Link
                    to={`/siparis/olustur?hazir=${preset.id}`}
                    className={`rounded-full px-5 py-2.5 text-sm font-bold shadow-sm transition hover:brightness-95 ${preset.light ? 'text-flour' : 'text-forest'}`}
                    style={{ backgroundColor: preset.color }}
                  >
                    Bununla başla
                  </Link>
                  <span className="ml-auto flex items-center gap-1.5 text-sm font-semibold text-forest/80">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    12 dk
                  </span>
                  <span className="font-hero text-xl font-black text-forest">{formatPrice(pizzaPrice({ ...preset, toppings: presetToppings(preset) }))}</span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
