import { Link } from 'react-router'

const DISHES = [
  { id: 'pizza', name: 'Pizza', text: 'Hamuru yoğur, sosu pişir, malzemeleri diz ve fırına ver.', image: '/images/recipes/margarita-pizza.webp', ready: true },
  { id: 'hamburger', name: 'Hamburger', text: 'Köfteyi ızgarada pişir, ekmeğin arasına kat kat diz.', image: '', ready: false },
  { id: 'makarna', name: 'Makarna', text: 'Makarnayı haşla, sosunu seç ve karıştır.', image: '', ready: false },
  { id: 'salata', name: 'Salata', text: 'Sebzeleri doğra, kaseye at ve sosunu ekle.', image: '', ready: false },
]

/** Atölyede hazırlanabilecek yemeklerin seçildiği sayfa. */
export default function WorkshopPage() {
  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-tomato">Atölye</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Bugün ne hazırlıyoruz?</h1>
        <p className="mt-3 text-lg text-muted">
          Bir yemek seç ve adım adım hazırla. Eklediğin her malzeme not kağıdına yazılır; sonunda tarifini kaydedebilirsin.
        </p>
      </header>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {DISHES.map((dish) => {
          const card = (
            <>
              <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-stone-100 to-stone-200">
                {dish.image ? (
                  <img src={dish.image} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                ) : (
                  <span className="grid h-full place-items-center font-display text-3xl font-bold text-ink/25">{dish.name}</span>
                )}
                {!dish.ready && (
                  <span className="absolute top-3 right-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-cream">Yakında</span>
                )}
              </div>
              <div className="p-4">
                <h2 className="text-xl font-bold">{dish.name}</h2>
                <p className="mt-1 text-sm text-muted">{dish.text}</p>
              </div>
            </>
          )
          return (
            <li key={dish.id}>
              {dish.ready ? (
                <Link
                  to={`/atolye/${dish.id}`}
                  className="group block overflow-hidden rounded-3xl border border-line bg-paper shadow-sm transition hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-tomato"
                >
                  {card}
                </Link>
              ) : (
                <div aria-disabled="true" className="overflow-hidden rounded-3xl border border-line bg-paper opacity-70">
                  {card}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
