import { useState } from 'react'
import { Link } from 'react-router'
import { BULK_DISCOUNT, discountRate, formatPrice, lineTotal, pizzaPrice, PRESETS, presetToppings } from '../../data/pizzaWorkshop'
import Plate from './Plate'
import SectionTitle from './SectionTitle'

const PEOPLE = [1, 2, 3, 4, 5, 6, 7, 8]

/** Her kişiye bir küçük boy pizza düşer; 5 ve daha fazla pizzada toplu sipariş indirimi uygulanır. */
export default function TablePlanner() {
  const [people, setPeople] = useState(2)
  const margarita = PRESETS[0]
  const unit = pizzaPrice({ ...margarita, size: 'kucuk', toppings: presetToppings(margarita) })
  const fullPrice = unit * people
  const total = lineTotal(unit, people)
  const discounted = discountRate(people) > 0

  return (
    <section id="sofra" aria-labelledby="plan-title" className="scroll-mt-4 grid items-center gap-10 overflow-hidden bg-forest px-4 py-16 sm:px-8 lg:grid-cols-2 lg:px-[6vw]">
      <div>
        <div id="plan-title">
          <SectionTitle number="03" label="Kaç kişisiniz?" accent="kur." dark>
            Sofrayı
          </SectionTitle>
        </div>
        <p className="font-script mt-4 text-2xl leading-snug font-bold text-saffron xl:text-[1.9rem]">
          Kimse pizzasız kalmasın, sofranız neşeyle dolsun;
          <br />
          kaç kişiyseniz seçin, herkese bir pizza olsun.
        </p>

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

        <div className="mt-8 flex flex-wrap items-end gap-x-4 gap-y-1" aria-live="polite">
          {discounted && (
            <span className="font-hero text-3xl font-bold text-flour/50 line-through decoration-chili decoration-[3px]">
              <span className="sr-only">İndirimsiz fiyat: </span>
              {formatPrice(fullPrice)}
            </span>
          )}
          <span className="font-hero text-6xl font-black text-saffron">{formatPrice(total)}</span>
          {discounted && <span className="mb-2 rounded-full bg-chili px-3 py-1 text-sm font-bold text-flour">%{BULK_DISCOUNT.rate * 100} indirim</span>}
        </div>
        <p className="mt-1 text-lg text-flour/80">
          {people} küçük boy pizza · kişi başı {formatPrice(Math.round(total / people))} · teslimat ücretsiz
        </p>
        {!discounted && (
          <p className="mt-1 text-base text-saffron/90">
            {BULK_DISCOUNT.minQuantity} ve üzeri pizzada %{BULK_DISCOUNT.rate * 100} indirim.
          </p>
        )}
        <Link
          to="/siparis/olustur?boy=kucuk"
          className="mt-6 inline-block rounded-full bg-saffron px-8 py-4 text-lg font-semibold text-forest transition hover:bg-saffron/85"
        >
          Siparişe başla →
        </Link>
        <p className="mt-2 text-sm text-flour/60">Fiyatlar margarita üzerinden hesaplanmıştır; malzemeye göre değişir.</p>
      </div>

      {/* Büyük yeşil daire: ortada kişi sayısı, çevresinde önerilen pizzalar */}
      {/* Tepeden görülen, kırmızı beyaz karolu örtülü yuvarlak masa; ortada kişi sayısı yazan bir kart durur. */}
      <div className="relative mx-auto aspect-square w-full max-w-lg">
        <img src="/images/ana-sayfa/masa.webp" loading="lazy" decoding="async" alt="" className="absolute inset-0 h-full w-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)] select-none" />
        <div className="absolute inset-0 grid place-items-center text-center">
          <div className="grid aspect-square w-[30%] place-items-center rounded-full bg-flour text-forest shadow-[0_8px_18px_rgba(0,0,0,0.3)]">
            <div>
              <p className="font-hero text-6xl leading-none font-black sm:text-7xl">{people}</p>
              <p className="font-script text-xl font-bold sm:text-2xl">kişilik sofra</p>
            </div>
          </div>
        </div>
        {/* Her kişi için bir tahta; kişi sayısı arttıkça tahtalar çemberin çevresine eşit aralıklarla dizilir ve küçülür. */}
        {Array.from({ length: people }, (_, index) => {
          const angle = (index / people) * Math.PI * 2 - Math.PI / 2
          const width = people <= 2 ? 27 : people <= 4 ? 24 : people <= 6 ? 21 : 18
          const preset = PRESETS[index % PRESETS.length]
          return (
            <div
              key={index}
              className="absolute transition-all duration-500 ease-out"
              style={{
                width: `${width}%`,
                left: `${50 + Math.cos(angle) * 33 - width / 2}%`,
                top: `${50 + Math.sin(angle) * 33 - width / 2}%`,
              }}
            >
              <Plate photo={preset.photo} className="animate-[float-in_0.4s_ease-out]" />
            </div>
          )
        })}
      </div>
    </section>
  )
}
