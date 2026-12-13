const REVIEWS = [
  { order: 'Sipariş #0412', name: 'Melis A.', item: '1 x Margarita, ince hamur', stars: 5, text: 'Hamuru incecik, fesleğeni taptaze. Fırından yeni çıkmış gibi geldi.' },
  { order: 'Sipariş #0977', name: 'Can T.', item: '2 x Karışık, büyük boy', stars: 5, text: 'Çocuklar malzemeleri kendileri seçti, ikinci pizzayı da hemen istediler.' },
  { order: 'Sipariş #1304', name: 'Zeynep K.', item: '1 x Ateşli, kalın kenar', stars: 5, text: 'Acılı sos tam kıvamında. Kalın kenar ayrı bir lezzet.' },
  { order: 'Sipariş #1688', name: 'Burak Y.', item: '1 x Mantarlı, ince hamur', stars: 5, text: 'Krema sosu ve mantar çok iyi gidiyor. Kavurması da bol.' },
]

/** Mutfaktaki sipariş ipi gibi: yorumlar mandallarla asılı fişlerde durur. */
export default function ReviewTickets() {
  return (
    <section id="yorumlar" aria-labelledby="reviews-title" className="scroll-mt-4 bg-flour px-4 py-16 sm:px-8 lg:px-[6vw]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-title" className="font-hero text-5xl leading-tight font-black tracking-tight text-forest sm:text-6xl">
          Fırından <span className="font-script text-[1.15em] font-bold text-chili">yorumlar.</span>
        </h2>
      </div>
      <div className="relative mt-12">
        {/* Mutfaktaki paslanmaz çelik sipariş rayı */}
        <span aria-hidden="true" className="absolute inset-x-0 top-8 h-3 sm:top-3 rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-[0_4px_8px_rgba(0,0,0,0.25)]" />
        {/* Telefonda fişler yan yana dizilir ve parmakla kaydırılır; daha geniş ekranda ızgara olur. */}
        <ul className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pt-5 pb-6 [scrollbar-width:none] sm:pt-0 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
          {REVIEWS.map((review, index) => (
            <li
              key={review.order}
              // Fiş mandaldan asılıdır: üzerine gelince tepesinden dönerek hafifçe yana sallanır (sırayla sağa, sola).
              className="relative w-[78%] shrink-0 snap-center pt-1 transition-[rotate] sm:w-auto duration-700 ease-[cubic-bezier(.34,1.8,.5,1)] [rotate:var(--egim)] hover:[rotate:var(--sallanma)]"
              style={{
                transformOrigin: '50% 12px',
                ['--egim' as string]: `${[-2, 1.5, -1, 2][index]}deg`,
                ['--sallanma' as string]: `${[-2, 1.5, -1, 2][index] + (index % 2 ? -6 : 6)}deg`,
              }}
            >
              <img src="/images/ana-sayfa/mandal.webp" loading="lazy" decoding="async" alt="" className="absolute -top-5 left-1/2 z-10 h-24 -translate-x-1/2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.35)] select-none" />
              <figure className="relative isolate mt-6 px-7 pt-14 pb-12 font-mono text-[15px] text-zinc-800">
                {/* Kağıt ve gölgesi yazıdan ayrı bir katmandadır. */}
                <img
                  src="/images/ana-sayfa/fis.webp"
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="absolute inset-0 -z-10 h-full w-full select-none [filter:sepia(0.32)_saturate(1.25)_brightness(0.98)_drop-shadow(0_12px_14px_rgba(28,51,23,0.22))]"
                />
                <p className="text-center text-base font-bold tracking-widest text-zinc-800 uppercase">Lulu&apos;s · Sipariş fişi</p>
                <p className="mt-1 text-center text-[15px] font-semibold text-zinc-700">{review.order}</p>
                <p className="mt-3 border-t border-dashed border-zinc-400 pt-3 font-bold">{review.name}</p>
                <p className="text-zinc-600">{review.item}</p>
                <p className="mt-2 text-[2rem] leading-none tracking-wider text-chili drop-shadow-[0_1px_0_rgba(0,0,0,0.2)]" aria-label={`5 üzerinden ${review.stars} yıldız`}>
                  {'★'.repeat(review.stars)}
                  <span className="text-zinc-300">{'★'.repeat(5 - review.stars)}</span>
                </p>
                <blockquote className="font-hero mt-3 border-t border-dashed border-zinc-400 pt-3 text-xl leading-snug text-forest italic">{review.text}</blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
