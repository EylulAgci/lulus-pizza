import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import OrderReceipt from '../components/workshop/OrderReceipt'
import PizzaPreview from '../components/workshop/PizzaPreview'
import { useToast } from '../context/toastContext'
import { describePizza, doneness } from '../data/pizzaWorkshop'
import type { OrderStatus } from '../interfaces/order'
import { deleteOrder, formatDate, getOrder, orderStatus, STATUS_LABELS } from '../services/orderStorage'
import NotFoundPage from './NotFoundPage'

const STEPS: OrderStatus[] = ['hazirlaniyor', 'yolda', 'teslim-edildi']

export default function OrderDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [order] = useState(() => getOrder(id))
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!order) return <NotFoundPage message="Aradığın sipariş bulunamadı. İptal edilmiş olabilir." />

  const status = orderStatus(order)
  const delivered = status === 'teslim-edildi'
  const { pizza, customer } = order

  function handleDelete() {
    deleteOrder(order!.id)
    setConfirmOpen(false)
    showToast(delivered ? 'Sipariş listeden kaldırıldı' : 'Siparişin iptal edildi')
    navigate('/siparislerim')
  }

  return (
    <article className="space-y-8">
      <Link to="/siparislerim" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        ← Siparişlerime dön
      </Link>

      <header className="space-y-4 rounded-[2rem] border border-line bg-paper p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
            <h1 className="mt-1 text-4xl leading-tight font-bold">
              {order.quantity > 1 && `${order.quantity} x `}
              {describePizza(pizza)}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {!delivered && (
              <Link to={`/siparis/${order.id}/duzenle`} className="rounded-full bg-ink px-5 py-2.5 font-semibold text-cream hover:bg-ink/85">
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
        {/* Siparişin durumu: hazırlanıyor → yolda → teslim edildi */}
        <ol aria-label="Sipariş durumu" className="flex items-center">
          {STEPS.map((key, index) => {
            const reached = STEPS.indexOf(status) >= index
            return (
              <li key={key} aria-current={key === status ? 'step' : undefined} className={`flex items-center ${index > 0 ? 'flex-1' : ''}`}>
                {index > 0 && <span aria-hidden="true" className={`mx-2 h-0 flex-1 border-t-[3px] border-dashed ${reached ? 'border-basil' : 'border-ink/20'}`} />}
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${reached ? STATUS_LABELS[key].badge : 'bg-line/60 text-muted'}`}>
                  {STATUS_LABELS[key].label}
                </span>
              </li>
            )
          })}
        </ol>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <div className="mx-auto w-full max-w-md drop-shadow-[0_16px_24px_rgba(43,33,28,0.25)]">
            <PizzaPreview build={{ toppings: pizza.toppings, spices: pizza.spices }} sauce={pizza.sauce} baked doneness={doneness(pizza.bake)} />
          </div>
          <section className="rounded-3xl border border-line bg-paper p-6">
            <h2 className="text-2xl font-bold">Teslimat bilgileri</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ['Ad soyad', customer.name],
                ['Telefon', customer.phone],
                ['Adres', customer.address],
                ['Not', customer.note || '-'],
                ['Pişirme', `${pizza.bake.temperature} °C, ${pizza.bake.minutes} dakika`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
                  <dd className="mt-1 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <div className="lg:pt-4">
          <OrderReceipt size={pizza.size} crust={pizza.crust} sauce={pizza.sauce} toppings={pizza.toppings} spices={pizza.spices} quantity={order.quantity} />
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
