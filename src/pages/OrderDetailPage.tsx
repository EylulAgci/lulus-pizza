import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import OrderProgress from '../components/OrderProgress'
import OrderReceipt from '../components/workshop/OrderReceipt'
import PizzaPreview from '../components/workshop/PizzaPreview'
import { useToast } from '../context/toastContext'
import { describePizza, doneness, findSauce, findSpice, formatPrice, normalizeToppings, findTopping } from '../data/pizzaWorkshop'
import { deleteOrder, formatDate, getOrderGroup, orderStatus } from '../services/orderStorage'
import NotFoundPage from './NotFoundPage'

/** Bir siparişin ayrıntısı; birlikte verilen bütün pizzalar tek sayfada görünür. */
export default function OrderDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [orders] = useState(() => getOrderGroup(id))
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (orders.length === 0) return <NotFoundPage message="Aradığın sipariş bulunamadı. İptal edilmiş olabilir." />

  const [first] = orders
  const status = orderStatus(first)
  const delivered = status === 'teslim-edildi'
  // Kurye yola çıktıktan sonra sipariş değiştirilemez.
  const editable = status === 'hazirlaniyor'
  const single = orders.length === 1
  const { customer } = first
  const pizzaCount = orders.reduce((sum, order) => sum + order.quantity, 0)
  const total = orders.reduce((sum, order) => sum + order.total, 0)

  function handleDelete() {
    orders.forEach((order) => deleteOrder(order.id))
    setConfirmOpen(false)
    showToast(delivered ? 'Sipariş listeden kaldırıldı' : 'Siparişin iptal edildi')
    navigate('/siparislerim')
  }

  return (
    <article className="space-y-8">
      <Link to="/siparislerim" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        ← Siparişlerime dön
      </Link>

      <header className="space-y-5 rounded-[2rem] border border-line bg-paper p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{formatDate(first.createdAt)}</p>
            <h1 className="mt-1 text-4xl leading-tight font-bold">
              {single ? (
                <>
                  {first.quantity > 1 && `${first.quantity} x `}
                  {describePizza(first.pizza)}
                </>
              ) : (
                `${pizzaCount} pizzalık sipariş`
              )}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {editable && (
              <Link to={`/siparis/${first.id}/duzenle`} className="rounded-full bg-ink px-5 py-2.5 font-semibold text-cream hover:bg-ink/85">
                Düzenle
              </Link>
            )}
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="rounded-full border border-tomato px-5 py-2.5 font-semibold text-tomato hover:bg-tomato hover:text-white"
            >
              {delivered ? 'Listeden kaldır' : 'Siparişi iptal et'}
            </button>
          </div>
        </div>
        <OrderProgress status={status} />
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          {single ? (
            <div className="mx-auto w-full max-w-md drop-shadow-[0_16px_24px_rgba(43,33,28,0.25)]">
              <PizzaPreview build={{ toppings: first.pizza.toppings, spices: first.pizza.spices }} sauce={first.pizza.sauce} baked doneness={doneness(first.pizza.bake)} />
            </div>
          ) : (
            <section aria-label="Siparişteki pizzalar" className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center gap-4 rounded-3xl border border-line bg-paper p-4">
                  <PizzaPreview build={{ toppings: order.pizza.toppings, spices: order.pizza.spices }} sauce={order.pizza.sauce} baked className="w-24 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold">
                      {order.quantity > 1 && `${order.quantity} x `}
                      {describePizza(order.pizza)}
                    </h2>
                    <p className="text-sm text-ink/75">
                      {findSauce(order.pizza.sauce).name} ·{' '}
                      {normalizeToppings(order.pizza.toppings)
                        .map((row) => findTopping(row.toppingId)?.name)
                        .filter(Boolean)
                        .join(', ')}
                      {(order.pizza.spices ?? []).length > 0 && ` · ${(order.pizza.spices ?? []).map((spiceId) => findSpice(spiceId)?.name).join(', ')}`}
                    </p>
                  </div>
                  <p className="shrink-0 text-lg font-bold">{formatPrice(order.total)}</p>
                </div>
              ))}
              <p className="flex justify-between rounded-3xl bg-ink px-5 py-3 text-lg font-bold text-cream">
                <span>Toplam</span>
                <span>{formatPrice(total)}</span>
              </p>
            </section>
          )}
          <section className="rounded-3xl border border-line bg-paper p-6">
            <h2 className="text-2xl font-bold">Teslimat bilgileri</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ['Ad soyad', customer.name],
                ['Telefon', customer.phone],
                ['Adres', customer.address],
                ['Not', customer.note || '-'],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
                  <dd className="mt-1 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <div className="space-y-6 lg:pt-4">
          {orders.map((order) => (
            <OrderReceipt
              key={order.id}
              size={order.pizza.size}
              crust={order.pizza.crust}
              sauce={order.pizza.sauce}
              toppings={order.pizza.toppings}
              spices={order.pizza.spices}
              quantity={order.quantity}
            />
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={delivered ? 'Siparişi listeden kaldır' : 'Siparişi iptal et'}
        message={
          delivered
            ? 'Bu sipariş Siparişlerim listesinden kaldırılacak. Bu işlem geri alınamaz.'
            : 'Siparişini iptal etmek istediğine emin misin? Bu işlem geri alınamaz.'
        }
        confirmLabel={delivered ? 'Evet, kaldır' : 'Evet, iptal et'}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  )
}
