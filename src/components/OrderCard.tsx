import { Link } from 'react-router'
import { countToppings, describePizza, formatPrice } from '../data/pizzaWorkshop'
import type { Order } from '../interfaces/order'
import { formatDate, orderStatus, STATUS_LABELS } from '../services/orderStorage'
import PizzaPreview from './workshop/PizzaPreview'

/** Siparişlerim listesindeki kart. */
export default function OrderCard({ order }: { order: Order }) {
  const status = STATUS_LABELS[orderStatus(order)]
  const toppings = countToppings(order.pizza.toppings)
  return (
    <Link
      to={`/siparis/${order.id}`}
      className="group flex gap-4 rounded-3xl border border-line bg-paper p-4 transition hover:-translate-y-0.5 hover:border-ink hover:shadow-md"
    >
      <PizzaPreview build={{ toppings: order.pizza.toppings, spices: order.pizza.spices }} sauce={order.pizza.sauce} baked className="w-24 shrink-0 sm:w-28" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.badge}`}>{status.label}</span>
          <span className="text-sm text-muted">{formatDate(order.createdAt)}</span>
        </div>
        <h2 className="mt-2 text-xl font-bold group-hover:text-tomato">
          {order.quantity > 1 && `${order.quantity} x `}
          {describePizza(order.pizza)}
        </h2>
        <p className="truncate text-sm text-muted">{toppings.map((row) => row.name).join(', ') || 'Malzemesiz'}</p>
        <div className="mt-2 flex items-end justify-between gap-2">
          <p className="min-w-0 truncate text-sm">
            <span className="font-semibold">{order.customer.name}</span> · {order.customer.address}
          </p>
          <p className="shrink-0 text-lg font-bold">{formatPrice(order.total)}</p>
        </div>
      </div>
    </Link>
  )
}
