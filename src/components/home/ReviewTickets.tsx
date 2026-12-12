const REVIEWS = [
  { order: 'Sipariş #0412 · Pzt 19:42', name: 'Melis A.', item: '1 x Margarita, ince hamur', stars: 5, text: 'Hamuru incecik, fesleğeni taptaze. Fırından yeni çıkmış gibi geldi.', time: '31 dakikada kapıda' },
  { order: 'Sipariş #0977 · Çar 20:10', name: 'Can T.', item: '2 x Karışık, büyük boy', stars: 5, text: 'Çocuklar malzemeleri kendileri seçti, ikinci pizzayı da hemen istediler.', time: '38 dakikada kapıda' },
  { order: 'Sipariş #1304 · Per 21:05', name: 'Zeynep K.', item: '1 x Ateşli, kalın kenar', stars: 4, text: 'Acılı sos tam kıvamında. Kalın kenar ayrı bir lezzet.', time: '27 dakikada kapıda' },
  { order: 'Sipariş #1688 · Paz 18:30', name: 'Burak Y.', item: '1 x Mantarlı, sossuz', stars: 5, text: 'Sossuz pizzayı ilk kez denedim; zeytinyağı ve mantar çok iyi gidiyor.', time: '34 dakikada kapıda' },
]

/** Mutfaktaki sipariş ipi gibi: yorumlar mandallarla asılı fişlerde durur. */
export default function ReviewTickets() {
  return (
    <section id="yorumlar" aria-labelledby="reviews-title" className="scroll-mt-4 bg-flour px-4 py-16 sm:px-8 lg:px-[6vw]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-title" className="font-hero text-5xl leading-tight font-black tracking-tight text-forest sm:text-6xl">
          Fırından <span className="font-script text-[1.15em] font-bold text-chili">yorumlar.</span>
        </h2>
        <p className="text-base text-forest/60">Örnek müşteri yorumları</p>
      </div>
      <div className="relative mt-12">
        {/* Mutfaktaki paslanmaz çelik sipariş rayı */}
        <span aria-hidden="true" className="absolute inset-x-0 top-3 h-3 rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-[0_4px_8px_rgba(0,0,0,0.25)]" />
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review, index) => (
            <li
              key={review.order}
              // Fiş mandaldan asılıdır: üzerine gelince tepesinden dönerek hafifçe yana sallanır (sırayla sağa, sola).
              className="relative pt-1 transition-[rotate] duration-700 ease-[cubic-bezier(.34,1.8,.5,1)] [rotate:var(--egim)] hover:[rotate:var(--sallanma)]"
              style={{
                transformOrigin: '50% 12px',
                ['--egim' as string]: `${[-2, 1.5, -1, 2][index]}deg`,
                ['--sallanma' as string]: `${[-2, 1.5, -1, 2][index] + (index % 2 ? -6 : 6)}deg`,
              }}
            >
              {/* Telefonda fişler alt alta dizildiği için her fişin kendi rayı vardır. */}
              {index > 0 && <span aria-hidden="true" className="absolute inset-x-0 top-3 h-3 rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-[0_4px_8px_rgba(0,0,0,0.25)] sm:hidden" />}
              <img src="/images/ana-sayfa/mandal.webp" alt="" className="absolute -top-5 left-1/2 z-10 h-24 -translate-x-1/2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.35)] select-none" />
              <figure className="relative isolate mt-6 px-7 pt-14 pb-14 font-mono text-[15px] text-zinc-800">
                {/* Kağıt ve gölgesi yazıdan ayrı bir katmandadır. */}
                <img
                  src="/images/ana-sayfa/fis.webp"
                  alt=""
                  className="absolute inset-0 -z-10 h-full w-full select-none [filter:sepia(0.32)_saturate(1.25)_brightness(0.98)_drop-shadow(0_12px_14px_rgba(28,51,23,0.22))]"
                />
                <p className="text-center text-xs tracking-widest text-zinc-500 uppercase">Lulu&apos;s · Sipariş fişi</p>
                <p className="mt-1 text-center text-[13px] text-zinc-500">{review.order}</p>
                <p className="mt-3 border-t border-dashed border-zinc-400 pt-3 font-bold">{review.name}</p>
                <p className="text-zinc-600">{review.item}</p>
                <p className="mt-1 text-lg text-chili" aria-label={`5 üzerinden ${review.stars} yıldız`}>
                  {'★'.repeat(review.stars)}
                  <span className="text-zinc-300">{'★'.repeat(5 - review.stars)}</span>
                </p>
                <blockquote className="font-hero mt-3 border-t border-dashed border-zinc-400 pt-3 text-xl leading-snug text-forest italic">{review.text}</blockquote>
                <figcaption className="mt-4 text-[13px] font-bold">{review.time}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
