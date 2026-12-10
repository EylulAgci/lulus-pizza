import { Link, NavLink, Outlet, useMatch } from 'react-router'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition sm:px-4 ${isActive ? 'bg-ink text-cream' : 'text-ink hover:bg-line'}`

export default function Layout() {
  // Pizza atölyesi bütün ekranı kaplayan bir tezgah sahnesidir; dar sayfa düzeni kullanılmaz.
  const fullScreen = useMatch('/atolye/pizza')
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Recipe Website ana sayfa" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-tomato text-cream">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 15a8 8 0 0 1 16 0z" />
                <path d="M3 15h18M12 5v2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="hidden whitespace-nowrap font-display text-lg font-bold min-[480px]:inline sm:text-xl">Recipe Website</span>
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>
              Tarifler
            </NavLink>
            <NavLink to="/atolye" className={navClass}>
              Atölye
            </NavLink>
            <NavLink to="/tarif/yeni" className={navClass}>
              Yeni Tarif
            </NavLink>
          </nav>
        </div>
      </header>

      <main className={fullScreen ? 'flex flex-1 flex-col' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6'}>
        <Outlet />
      </main>

      <footer className="border-t border-line py-6 text-center text-sm text-muted">
        Tarifler yalnızca bu tarayıcıda saklanır.
      </footer>
    </div>
  )
}
