import { useState } from 'react'
import { Link } from 'react-router'
import OrderCard from '../components/OrderCard'
import { getOrders, groupOrders } from '../services/orderStorage'

export default function OrdersPage() {
  // Birlikte verilen pizzalar tek bir sipariş olarak gruplanır.
  const [groups] = useState(() => groupOrders(getOrders()))

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Siparişlerim</h1>
          <p className="mt-2 text-muted">Verdiğin siparişler bu tarayıcıda saklanır. Hazırlanırken düzenleyebilir, iptal edebilirsin.</p>
        </div>
        <Link to="/siparis/olustur" className="rounded-full bg-tomato px-5 py-3 font-semibold text-white hover:bg-tomato-dark">
          + Yeni sipariş
        </Link>
      </header>

      {groups.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper px-6 py-14 text-center">
          <h2 className="text-2xl font-bold">Henüz siparişin yok</h2>
          <p className="mt-2 text-muted">Hamurundan malzemesine kadar pizzanı kendin oluştur, biz taş fırında pişirelim.</p>
          <Link to="/siparis/olustur" className="mt-6 inline-block rounded-full bg-tomato px-5 py-3 font-semibold text-white hover:bg-tomato-dark">
            İlk pizzanı oluştur
          </Link>
        </div>
      ) : (
        <section aria-label="Siparişler" className="grid gap-4 lg:grid-cols-2">
          {groups.map((group) => (
            <OrderCard key={group[0].id} orders={group} />
          ))}
        </section>
      )}
    </div>
  )
}
