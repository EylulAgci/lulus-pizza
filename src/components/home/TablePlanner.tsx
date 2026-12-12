import { useState } from 'react'
import { Link } from 'react-router'
import { findSize, formatPrice, pizzaPrice, PRESETS, presetToppings } from '../../data/pizzaWorkshop'
import type { PizzaSize } from '../../interfaces/order'
import Plate from './Plate'
import SectionTitle from './SectionTitle'

const PEOPLE = [1, 2, 3, 4, 5, 6, 7, 8]

/** Kaç kişiye kaç pizza: büyük pizza 3-4, orta 2, küçük 1 kişiyi doyurur. */
function recommend(people: number): PizzaSize[] {
  const sizes: PizzaSize[] = []
  let left = people
  while (left > 0) {
    if (left >= 3) {
      sizes.push('buyuk')
      left -= 4
    } else if (left === 2) {
      sizes.push('orta')
      left = 0
    } else {
      sizes.push('kucuk')
      left = 0
    }
  }
  return sizes
}

/** Kaç kişi olduğu seçilince önerilen pizzalar ve yaklaşık tutar gösterilir. */
export default function TablePlanner() {
  const [people, setPeople] = useState(2)
  const sizes = recommend(people)
  const margarita = PRESETS[0]
  const total = sizes.reduce((sum, size) => sum + pizzaPrice({ ...margarita, size, toppings: presetToppings(margarita) }), 0)
  const summary = Object.entries(
    sizes.reduce<Record<string, number>>((acc, size) => ({ ...acc, [size]: (acc[size] ?? 0) + 1 }), {}),
  )
    .map(([size, count]) => `${count} ${findSize(size as PizzaSize).name.toLocaleLowerCase('tr')}`)
    .join(' + ')

  return (
    <section id="sofra" aria-labelledby="plan-title" className="scroll-mt-4 grid items-center gap-10 overflow-hidden bg-forest px-4 py-16 sm:px-8 lg:grid-cols-2 lg:px-[6vw]">
      <div>
        <div id="plan-title">
          <SectionTitle number="03" label="Kaç kişisiniz?" accent="kur." dark>
            Sofrayı
          </SectionTitle>
        </div>
        <p className="mt-3 max-w-md text-lg text-flour/80">Kaç kişi olduğunuzu seçin, kaç pizza gerektiğini biz söyleyelim.</p>

        <p className="mt-8 text-lg font-semibold text-flour">Kişi sayısı</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Kişi sayısı">
          {PEOPLE.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={people === value}
              onClick={() => setPeople(value)}
              className={`h-12 w-14 rounded-full border text-lg font-bold transition ${
                people === value ? 'border-flour bg-flour text-forest' : 'border-flour/30 text-flour hover:border-flour'
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        <p className="font-hero mt-8 text-6xl font-black text-saffron" aria-live="polite">
          {formatPrice(total)}
        </p>
        <p className="mt-1 text-lg text-flour/80">
          {summary} pizza · kişi başı yaklaşık {formatPrice(Math.round(total / people))} · teslimat ücretsiz
        </p>
        <Link
          to={`/siparis/olustur?boy=${sizes[0]}`}
          className="mt-6 inline-block rounded-full bg-saffron px-8 py-4 text-lg font-semibold text-forest transition hover:bg-saffron/85"
        >
          Siparişe başla →
        </Link>
        <p className="mt-2 text-sm text-flour/60">Fiyatlar margarita üzerinden hesaplanmıştır; malzemeye göre değişir.</p>
      </div>

      {/* Büyük yeşil daire: ortada kişi sayısı, çevresinde önerilen pizzalar */}
      <div className="relative mx-auto aspect-square w-full max-w-md rounded-full bg-leaf/60 shadow-[inset_0_0_0_2.5rem_rgba(114,176,101,0.35)]">
        <div className="absolute inset-0 grid place-items-center text-center text-flour">
          <div>
            <p className="font-script text-2xl font-bold">kişilik sofra</p>
            <p className="font-hero text-8xl leading-none font-black">{people}</p>
          </div>
        </div>
        {/* Her kişi için bir tahta; kişi sayısı arttıkça tahtalar çemberin çevresine eşit aralıklarla dizilir ve küçülür. */}
        {Array.from({ length: people }, (_, index) => {
          const angle = (index / people) * Math.PI * 2 - Math.PI / 2
          const width = people <= 2 ? 30 : people <= 4 ? 26 : people <= 6 ? 22 : 19
          const preset = PRESETS[index % PRESETS.length]
          return (
            <div
              key={index}
              className="absolute transition-all duration-500 ease-out"
              style={{
                width: `${width}%`,
                left: `${50 + Math.cos(angle) * 42 - width / 2}%`,
                top: `${50 + Math.sin(angle) * 42 - width / 2}%`,
              }}
            >
              <Plate toppings={presetToppings(preset)} sauce={preset.sauce} className="animate-[float-in_0.4s_ease-out]" />
            </div>
          )
        })}
      </div>
    </section>
  )
}
