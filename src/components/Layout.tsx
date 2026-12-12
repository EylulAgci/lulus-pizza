import { Link, NavLink, Outlet, useMatch } from 'react-router'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition sm:px-4 ${isActive ? 'bg-ink text-cream' : 'text-ink hover:bg-line'}`

export default function Layout() {
  // Pizza oluşturma bütün ekranı kaplayan bir tezgah sahnesidir; dar sayfa düzeni kullanılmaz.
  const builder = useMatch('/siparis/olustur')
  // Ana sayfa kenardan kenara renkli bölümlerden oluşur; üst menü saydamdır ve ilk bölümün üstünde durur.
  const home = useMatch('/')
  const fullScreen = builder || home
  return (
    <div className="flex min-h-screen flex-col">
      <header className={home ? 'absolute inset-x-0 top-0 z-40' : 'sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur'}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Lulu's ana sayfa" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-tomato text-cream">
              {/* Pizza dilimi */}
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6c5.6-2.7 12.4-2.7 18 0L12 21z" />
                <circle cx="10" cy="9.5" r="1" fill="currentColor" />
                <circle cx="14" cy="11.5" r="1" fill="currentColor" />
              </svg>
            </span>
            <span className="hidden whitespace-nowrap font-display text-lg font-bold min-[480px]:inline sm:text-xl">Lulu&apos;s</span>
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>
              Ana sayfa
            </NavLink>
            <NavLink to="/siparis/olustur" className={navClass}>
              <span className="sm:hidden">Oluştur</span>
              <span className="hidden sm:inline">Pizzanı oluştur</span>
            </NavLink>
            <NavLink to="/siparislerim" className={navClass}>
              Siparişlerim
            </NavLink>
          </nav>
        </div>
      </header>

      <main className={fullScreen ? 'flex flex-1 flex-col' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6'}>
        <Outlet />
      </main>

    </div>
  )
}
