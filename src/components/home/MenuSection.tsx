import { useState } from 'react'
import { Link } from 'react-router'
import { formatPrice, pizzaPrice, PRESETS, presetToppings, type PizzaPreset } from '../../data/pizzaWorkshop'
import Plate from './Plate'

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
            Bugünün <span className="font-script text-[1.15em] font-bold text-chili">menüsü.</span>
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

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((preset) => (
          <li key={preset.id} className="group flex flex-col rounded-3xl bg-white/70 p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="grid aspect-[4/3] place-items-center rounded-2xl" style={{ backgroundColor: preset.color }}>
              <Plate toppings={presetToppings(preset)} sauce={preset.sauce} className="w-[62%] transition duration-500 group-hover:rotate-12" />
            </div>
            <div className="flex flex-1 flex-col px-2 pt-3 pb-1">
              <p className="text-xs font-semibold text-forest/60">{preset.tag}</p>
              <h3 className="font-hero text-2xl font-bold text-forest">{preset.name}</h3>
              <p className="mt-1 flex-1 text-sm text-forest/70">{preset.description}</p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <Link
                  to={`/siparis/olustur?hazir=${preset.id}`}
                  className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-flour transition hover:bg-forest/85"
                >
                  Bununla başla
                </Link>
                <span className="font-hero text-xl font-bold text-forest">{formatPrice(pizzaPrice({ ...preset, toppings: presetToppings(preset) }))}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
