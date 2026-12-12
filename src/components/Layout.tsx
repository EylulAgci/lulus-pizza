import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router'
import { useBasket } from '../services/basketStorage'

/** Ana sayfanın bölümleri ve oluşturucu; bölüm bağlantıları ana sayfada ilgili yere kaydırır. */
const LINKS = [
  { to: '/#menu', label: 'Menü' },
  { to: '/#nasil-calisir', label: 'Nasıl çalışır' },
  { to: '/#sofra', label: 'Sofra' },
  { to: '/#yorumlar', label: 'Yorumlar' },
]

export default function Layout() {
  // Pizza oluşturma bütün ekranı kaplayan bir tezgah sahnesidir; dar sayfa düzeni kullanılmaz.
  const builder = useMatch('/siparis/olustur')
  // Ana sayfa kenardan kenara renkli bölümlerden oluşur; üst menü saydamdır ve ilk bölümün üstünde durur.
  const home = useMatch('/')
  const fullScreen = builder || home
  const { hash } = useLocation()
  // Sepetteki pizza sayısı; sepet değişince (ör. menüden doğrudan eklenince) hemen güncellenir.
  const [basket] = useBasket()
  const basketCount = basket.reduce((sum, item) => sum + item.quantity, 0)

  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-3.5 py-2 text-base font-semibold transition lg:text-[17px] ${active ? 'bg-forest/10' : 'hover:bg-forest/10'}`

  return (
    // Bilgisayarda pizza oluşturucu tam ekrandır: sayfa kaymaz, kaydırma çubuğu çıkmaz (telefonda sayfa normal kayar).
    <div className={`flex min-h-screen flex-col ${builder ? 'lg:h-screen lg:overflow-hidden' : ''}`}>
      <header className={home ? 'absolute inset-x-0 top-0 z-40' : 'sticky top-0 z-40 border-b border-forest/10 bg-flour/90 backdrop-blur'}>
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3 text-forest sm:px-8 md:grid-cols-[1fr_auto_1fr] lg:px-[3vw]">
          <Link to="/" aria-label="Lulu's ana sayfa" className="font-hero justify-self-start text-3xl font-black tracking-tight">
            Lulu&apos;s.
          </Link>

          <nav aria-label="Ana menü" className="hidden items-center gap-1 md:flex lg:gap-2">
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to} className={linkClass(home !== null && hash === link.to.slice(1))}>
                {link.label}
              </Link>
            ))}
            <NavLink to="/siparis/olustur" className={({ isActive }) => linkClass(isActive)}>
              Pizzanı oluştur
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <NavLink
              to="/siparis/olustur"
              className="rounded-full bg-forest px-4 py-2 text-sm font-semibold whitespace-nowrap text-flour transition hover:bg-forest/85 md:hidden"
            >
              Oluştur
            </NavLink>
            <NavLink
              to="/siparislerim"
              className={({ isActive }) => `hidden rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition sm:block ${isActive ? 'bg-forest/10' : 'hover:bg-forest/10'}`}
            >
              Siparişlerim
            </NavLink>
            {/* Sepet: henüz sipariş edilmemiş pizzalar */}
            <NavLink
              to="/sepet"
              aria-label={`Sepetim (${basketCount} pizza)`}
              title="Sepetim"
              className={({ isActive }) =>
                `relative grid h-11 w-11 place-items-center rounded-full shadow-sm transition hover:scale-105 ${isActive ? 'bg-forest text-flour' : 'bg-flour/85 text-forest'}`
              }
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 4h2l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" />
                <circle cx="9.5" cy="20" r="1.3" />
                <circle cx="17" cy="20" r="1.3" />
              </svg>
              {basketCount > 0 && (
                <span aria-hidden="true" className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-chili px-1 text-[11px] font-bold text-flour">
                  {basketCount}
                </span>
              )}
            </NavLink>
          </div>
        </div>
      </header>

      <main className={fullScreen ? 'flex min-h-0 flex-1 flex-col' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6'}>
        <Outlet />
      </main>
    </div>
  )
}
