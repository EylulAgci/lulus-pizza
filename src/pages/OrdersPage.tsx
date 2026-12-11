import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import OrderCard from '../components/OrderCard'
import type { OrderStatus } from '../interfaces/order'
import { getOrders, orderStatus, STATUS_LABELS } from '../services/orderStorage'

const STATUS_KEYS = Object.keys(STATUS_LABELS) as OrderStatus[]

export default function OrdersPage() {
  const [orders] = useState(getOrders)
  const [params, setParams] = useSearchParams()
  const selected = (params.get('durum') ?? '') as OrderStatus | ''

  // Durumlar sayfa açıldığı ana göre hesaplanır.
  const statuses = useMemo(() => new Map(orders.map((order) => [order.id, orderStatus(order)])), [orders])
  const filtered = selected ? orders.filter((order) => statuses.get(order.id) === selected) : orders
  const countOf = (status: OrderStatus) => orders.filter((order) => statuses.get(order.id) === status).length

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active ? 'border-ink bg-ink text-cream' : 'border-line bg-paper hover:border-ink'}`
  const setStatus = (value: string) => setParams(value ? { durum: value } : {}, { replace: true })

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Siparişlerim</h1>
          <p className="mt-2 text-muted">Verdiğin siparişler bu tarayıcıda saklanır. Hazırlanırken veya yoldayken düzenleyebilir, iptal edebilirsin.</p>
        </div>
        <Link to="/siparis/olustur" className="rounded-full bg-tomato px-5 py-3 font-semibold text-white hover:bg-tomato-dark">
          + Yeni sipariş
        </Link>
      </header>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper px-6 py-14 text-center">
          <h2 className="text-2xl font-bold">Henüz siparişin yok</h2>
          <p className="mt-2 text-muted">Hamurundan malzemesine kadar pizzanı kendin oluştur, biz taş fırında pişirelim.</p>
          <Link to="/siparis/olustur" className="mt-6 inline-block rounded-full bg-tomato px-5 py-3 font-semibold text-white hover:bg-tomato-dark">
            İlk pizzanı oluştur
          </Link>
        </div>
      ) : (
        <>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Duruma göre filtrele">
            <button type="button" className={chip(selected === '')} onClick={() => setStatus('')} aria-pressed={selected === ''}>
              Tümü <span className="opacity-60">{orders.length}</span>
            </button>
            {STATUS_KEYS.map((key) => (
              <button key={key} type="button" className={chip(selected === key)} onClick={() => setStatus(selected === key ? '' : key)} aria-pressed={selected === key}>
                {STATUS_LABELS[key].label} <span className="opacity-60">{countOf(key)}</span>
              </button>
            ))}
          </div>
          {filtered.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-line bg-paper px-6 py-10 text-center text-muted">Bu durumda sipariş yok.</p>
          ) : (
            <section aria-label="Siparişler" className="grid gap-4 lg:grid-cols-2">
              {filtered.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  )
}
