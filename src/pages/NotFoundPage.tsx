import { Link } from 'react-router'

export default function NotFoundPage({ message = 'Aradığın sayfa bulunamadı.' }: { message?: string }) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="font-display text-7xl font-bold text-tomato">404</p>
      <h1 className="mt-4 text-3xl font-bold">Burada pişen bir şey yok</h1>
      <p className="mt-2 text-muted">{message}</p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-tomato px-6 py-3 font-semibold text-white hover:bg-tomato-dark">
        Ana sayfaya dön
      </Link>
    </div>
  )
}
