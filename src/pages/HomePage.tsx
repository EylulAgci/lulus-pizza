import { Link } from 'react-router'
import PizzaPreview from '../components/workshop/PizzaPreview'
import { formatPrice, SIZES, TOPPINGS, workshopImage } from '../data/pizzaWorkshop'

/** Ana sayfadaki örnek pizza. */
const SHOWCASE = [
  { toppingId: 'mozzarella', count: 10 },
  { toppingId: 'sucuk', count: 13 },
  { toppingId: 'mantar', count: 11 },
  { toppingId: 'biber', count: 16 },
  { toppingId: 'feslegen', count: 9 },
]

const HOW_IT_WORKS = [
  { title: 'Hamurunu seç', text: 'Boyu ve hamur tipini sen belirle: ince, klasik ya da kalın kenar.', image: 'acik-hamur' },
  { title: 'Sosunu seç', text: 'Klasik domates, acılı domates ya da sossuz.', image: 'tencere-sos' },
  { title: 'Malzemeleri serp', text: 'Malzemeleri tutup pizzanın üstüne bırak; fiyat fişe anında yazılır.', image: 'hazne-sucuk' },
  { title: 'Fırına ver', text: 'Pişme süresini ve sıcaklığını seç, taş fırında pişsin, kapına gelsin.', image: 'firin-foto' },
]

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-tomato px-6 py-10 text-cream sm:px-10 md:grid-cols-[1.1fr_1fr]">
        <div className="max-w-xl">
          <p className="text-sm font-semibold tracking-widest text-cream/80 uppercase">Taş fırın pizza</p>
          <h1 className="mt-2 text-5xl leading-tight font-bold sm:text-6xl">Pizzanı sen tasarla, biz pişirelim.</h1>
          <p className="mt-4 text-lg text-cream/90">
            Hamurunu, sosunu ve malzemelerini adım adım seç; pizzan gözünün önünde hazırlansın. Taş fırında pişip kapına gelsin.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/siparis/olustur" className="rounded-full bg-cream px-6 py-3 font-semibold text-tomato shadow-sm transition hover:bg-white">
              Pizzanı oluştur
            </Link>
            <Link to="/siparislerim" className="rounded-full border border-cream/60 px-6 py-3 font-semibold text-cream transition hover:bg-cream/10">
              Siparişlerim
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm animate-[float-in_0.8s_ease-out] drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)]">
          <PizzaPreview build={{ toppings: SHOWCASE }} baked />
        </div>
      </section>

      <section aria-labelledby="how-title" className="space-y-6">
        <h2 id="how-title" className="text-3xl font-bold">
          Nasıl çalışır?
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item, index) => (
            <li key={item.title} className="flex flex-col rounded-3xl border border-line bg-paper p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-tomato font-bold text-white">{index + 1}</span>
                <img src={workshopImage(item.image)} alt="" className="h-16 w-16 rounded-2xl object-cover" />
              </div>
              <h3 className="mt-4 text-xl font-bold">{item.title}</h3>
              <p className="mt-1 text-muted">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="menu-title" className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-3xl border border-line bg-paper p-6">
          <h2 id="menu-title" className="text-3xl font-bold">
            Fiyatlar
          </h2>
          <p className="mt-1 text-muted">Pizzanın fiyatı boyuna göre başlar; her malzeme ayrıca eklenir.</p>
          <ul className="mt-4 divide-y divide-line">
            {SIZES.map((size) => (
              <li key={size.id} className="flex items-baseline justify-between gap-4 py-3">
                <span>
                  <span className="font-semibold">{size.name} boy</span> <span className="text-sm text-muted">{size.detail}</span>
                </span>
                <span className="font-bold">{formatPrice(size.price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">Kalın kenar hamur +25 ₺, acılı sos +10 ₺. Teslimat ücretsiz.</p>
        </div>
        <div className="rounded-3xl border border-line bg-paper p-6">
          <h2 className="text-3xl font-bold">Malzemeler</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {TOPPINGS.map((topping) => (
              <li key={topping.id} className="flex items-center gap-3 rounded-2xl bg-cream p-2.5">
                <img src={workshopImage(topping.image)} alt="" className="h-11 w-11 shrink-0 object-contain" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{topping.name}</span>
                  <span className="text-sm text-muted">{formatPrice(topping.price)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
