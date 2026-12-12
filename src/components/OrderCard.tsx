import { Link } from 'react-router'
import { describePizza, formatPrice, pizzaSummary } from '../data/pizzaWorkshop'
import type { Order } from '../interfaces/order'
import { formatDate, orderStatus, STATUS_LABELS } from '../services/orderStorage'
import PizzaPreview from './workshop/PizzaPreview'

/** Siparişlerim listesindeki satır. Birlikte verilen pizzalar tek bir siparişte, tek satırda durur. */
export default function OrderCard({ orders }: { orders: Order[] }) {
  const [first] = orders
  const status = STATUS_LABELS[orderStatus(first)]
  const pizzaCount = orders.reduce((sum, order) => sum + order.quantity, 0)
  const total = orders.reduce((sum, order) => sum + order.total, 0)
  const single = orders.length === 1
  return (
    <Link
      to={`/siparis/${first.id}`}
      className="group flex gap-4 rounded-3xl border border-line bg-paper p-4 transition hover:-translate-y-0.5 hover:border-ink hover:shadow-md"
    >
      {/* Birden fazla pizza varsa küçük görselleri üst üste biner. */}
      <div className="flex shrink-0 items-center">
        {orders.slice(0, 3).map((order, index) => (
          <PizzaPreview
            key={order.id}
            build={{ toppings: order.pizza.toppings, spices: order.pizza.spices }}
            sauce={order.pizza.sauce}
            baked
            className={`${single ? 'w-24 sm:w-28' : 'w-16 sm:w-20'} ${index > 0 ? '-ml-8' : ''}`}
          />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.badge}`}>{status.label}</span>
          <span className="text-sm text-muted">{formatDate(first.createdAt)}</span>
        </div>
        <h2 className="mt-2 text-xl font-bold group-hover:text-tomato">
          {single ? (
            <>
              {first.quantity > 1 && `${first.quantity} x `}
              {describePizza(first.pizza)}
            </>
          ) : (
            `${pizzaCount} pizzalık sipariş`
          )}
        </h2>
        {/* Her pizzanın altında seçilenler yazar: sos, malzemeler, baharatlar. */}
        {single ? (
          <p className="truncate text-sm text-muted">{pizzaSummary(first.pizza)}</p>
        ) : (
          <ul className="mt-1 space-y-0.5 text-sm">
            {orders.map((order) => (
              <li key={order.id} className="truncate">
                <span className="font-semibold">
                  {order.quantity > 1 && `${order.quantity} x `}
                  {describePizza(order.pizza)}
                </span>
                <span className="text-muted"> · {pizzaSummary(order.pizza)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-2 flex items-end justify-between gap-2">
          <p className="min-w-0 truncate text-sm">
            <span className="font-semibold">{first.customer.name}</span> · {first.customer.address}
          </p>
          <p className="shrink-0 text-lg font-bold">{formatPrice(total)}</p>
        </div>
      </div>
    </Link>
  )
}
