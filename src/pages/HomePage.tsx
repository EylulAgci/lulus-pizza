import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import CountUp from '../components/home/CountUp'
import HeroCarousel from '../components/home/HeroCarousel'
import HowItWorks from '../components/home/HowItWorks'
import MenuSection from '../components/home/MenuSection'
import Plate from '../components/home/Plate'
import ReviewTickets from '../components/home/ReviewTickets'
import TablePlanner from '../components/home/TablePlanner'
import { PRESETS, presetToppings } from '../data/pizzaWorkshop'

const MARQUEE = ['Taş fırında pişer', 'Pizzanı sen tasarla', 'Kırk dakikada kapında', 'Her gün taze hamur', 'Ücretsiz teslimat', 'Dokuz malzeme, sonsuz pizza']

const STATS = [
  { value: 2, suffix: ' gün', label: 'Hamur mayalama' },
  { value: 9, suffix: '', label: 'Malzeme seçeneği' },
  { value: 40, suffix: ' dk', label: 'İçinde kapında' },
]

export default function HomePage() {
  // Üst menüdeki bölüm bağlantıları (/#menu gibi) sayfayı ilgili bölüme kaydırır.
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  }, [hash])

  return (
    <div className="overflow-x-clip">
      <HeroCarousel />

      {/* Kayan yazı şeridi */}
      <div className="overflow-hidden border-y border-flour/10 bg-forest py-4 text-flour" aria-label={MARQUEE.join(', ')}>
        <div aria-hidden="true" className="flex w-max animate-[marquee_40s_linear_infinite] motion-reduce:animate-none">
          {/* İki eş yarım; her yarım en geniş ekrandan da uzun olsun diye liste üç kez tekrarlanır. Animasyon tam bir yarım kayınca başa döner ve ek yeri görünmez. */}
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((text, index) => (
                <span key={index} className="font-hero flex items-center gap-8 pr-8 text-2xl italic">
                  {text}
                  <span className="text-saffron">✱</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Sözümüz */}
      <section aria-labelledby="promise-title" className="relative overflow-hidden bg-forest px-4 py-16 sm:px-8 lg:px-[6vw]">
        <img
          src="/images/ana-sayfa/karolu-bez.webp"
          alt=""
          className="pointer-events-none absolute -top-10 -right-10 w-40 rotate-12 drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)] select-none sm:-top-16 sm:-right-12 sm:w-80"
        />
        <div id="promise-title" className="sr-only">
          Sözümüz
        </div>
        <p className="flex items-center gap-2 text-lg font-semibold text-flour/80">
          <span className="font-hero text-3xl font-black text-saffron">01</span>
          <span aria-hidden="true" className="h-5 w-px bg-flour/40" />
          Sözümüz
        </p>
        <p className="font-hero mt-6 max-w-4xl text-4xl leading-tight font-light text-flour sm:text-6xl">
          Uzun bir gün mü? Mutfağa hiç girme. Hamuru biz açarız, fırını biz yakarız
          <span className="font-script text-[1.1em] font-bold text-saffron"> — sen sadece seç.</span>
        </p>
        <dl className="mt-12 grid max-w-4xl gap-6 border-t border-flour/15 pt-8 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="font-hero block text-6xl font-black text-saffron">
                  <CountUp to={stat.value} suffix={stat.suffix} />
                </span>
                <span className="text-lg text-flour/70">{stat.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <MenuSection />
      <HowItWorks />
      <TablePlanner />
      <ReviewTickets />

      {/* Kapanış */}
      <section aria-labelledby="cta-title" className="relative overflow-hidden bg-chili px-4 py-24 text-center sm:py-32">
        <span aria-hidden="true" className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-forest" />
        <span aria-hidden="true" className="absolute -right-20 -bottom-28 h-80 w-80 rounded-full bg-forest" />
        <Plate toppings={presetToppings(PRESETS[3])} sauce={PRESETS[3].sauce} className="absolute top-10 left-[6%] hidden w-40 md:block lg:w-48" />
        <Plate toppings={presetToppings(PRESETS[1])} className="absolute right-[8%] bottom-10 hidden w-40 md:block lg:w-52" />
        <Plate toppings={presetToppings(PRESETS[4])} sauce={PRESETS[4].sauce} className="absolute -top-14 right-[28%] hidden w-36 md:block" />
        <div className="relative">
          <p className="font-script text-3xl font-bold text-forest">taş fırından kapına</p>
          <h2 id="cta-title" className="font-hero mt-2 text-6xl font-black text-flour sm:text-8xl">
            Acıktın <span className="font-script font-bold text-forest">mı?</span>
          </h2>
          <Link to="/siparis/olustur" className="mt-8 inline-block rounded-full bg-forest px-8 py-4 text-lg font-semibold text-flour shadow-lg transition hover:bg-forest/85">
            Pizzamı oluştur
          </Link>
          <p className="mt-4 text-lg text-flour/90">Teslimat ücretsiz. Siparişini istediğin an düzenle ya da iptal et.</p>
        </div>
      </section>
    </div>
  )
}
