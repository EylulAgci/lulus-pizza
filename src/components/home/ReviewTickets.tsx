const REVIEWS = [
  { order: 'Sipariş #0412 · Pzt 19:42', name: 'Melis A.', item: '1 x Margarita, ince hamur', stars: 5, text: 'Hamuru incecik, fesleğeni taptaze. Fırından yeni çıkmış gibi geldi.', time: '31 dakikada kapıda' },
  { order: 'Sipariş #0977 · Çar 20:10', name: 'Can T.', item: '2 x Karışık, büyük boy', stars: 5, text: 'Çocuklar malzemeleri kendileri seçti, ikinci pizzayı da hemen istediler.', time: '38 dakikada kapıda' },
  { order: 'Sipariş #1304 · Per 21:05', name: 'Zeynep K.', item: '1 x Ateşli, kalın kenar', stars: 4, text: 'Acılı sos tam kıvamında. Kalın kenar ayrı bir lezzet.', time: '27 dakikada kapıda' },
  { order: 'Sipariş #1688 · Paz 18:30', name: 'Burak Y.', item: '1 x Mantarlı, sossuz', stars: 5, text: 'Sossuz pizzayı ilk kez denedim; zeytinyağı ve mantar çok iyi gidiyor.', time: '34 dakikada kapıda' },
]

const ZIGZAG = 'conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 12px 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat'

/** Mutfaktaki sipariş ipi gibi: yorumlar mandallarla asılı fişlerde durur. */
export default function ReviewTickets() {
  return (
    <section id="yorumlar" aria-labelledby="reviews-title" className="scroll-mt-4 bg-flour px-4 py-16 sm:px-8 lg:px-[6vw]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-title" className="font-hero text-5xl leading-tight font-black tracking-tight text-forest sm:text-6xl">
          Fırından <span className="font-script text-[1.15em] font-bold text-chili">yorumlar.</span>
        </h2>
        <p className="text-sm text-forest/60">Örnek müşteri yorumları</p>
      </div>
      <div className="relative mt-10">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-full bg-forest" />
        <ul className="grid gap-6 pt-0 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review, index) => (
            <li key={review.order} className="relative pt-3" style={{ transform: `rotate(${[-1.5, 1, -0.5, 1.5][index]}deg)`, transformOrigin: 'top center' }}>
              {/* Mandal */}
              <span aria-hidden="true" className="absolute top-0 left-1/2 z-10 h-5 w-4 -translate-x-1/2 rounded-sm bg-forest" />
              <figure
                className="bg-white px-5 pt-6 pb-8 font-mono text-[13px] text-forest shadow-[0_10px_20px_rgba(28,51,23,0.15)]"
                style={{ mask: ZIGZAG, WebkitMask: ZIGZAG }}
              >
                <p className="text-[11px] text-forest/60">{review.order}</p>
                <p className="mt-3 font-bold">{review.name}</p>
                <p className="text-forest/70">{review.item}</p>
                <p className="mt-1 text-chili" aria-label={`5 üzerinden ${review.stars} yıldız`}>
                  {'★'.repeat(review.stars)}
                  <span className="text-forest/20">{'★'.repeat(5 - review.stars)}</span>
                </p>
                <blockquote className="font-hero mt-3 text-lg leading-snug italic">{review.text}</blockquote>
                <figcaption className="mt-4 text-[11px] font-bold">{review.time}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
