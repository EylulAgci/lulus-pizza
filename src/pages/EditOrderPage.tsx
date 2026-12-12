import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import OrderForm from '../components/OrderForm'
import { useToast } from '../context/toastContext'
import { describePizza } from '../data/pizzaWorkshop'
import { getOrderGroup, orderStatus, updateOrder } from '../services/orderStorage'
import NotFoundPage from './NotFoundPage'

export default function EditOrderPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [orders] = useState(() => getOrderGroup(id))

  if (orders.length === 0) return <NotFoundPage message="Düzenlemek istediğin sipariş bulunamadı." />
  const [first] = orders
  const single = orders.length === 1

  // Kurye yola çıktıktan sonra sipariş değiştirilemez.
  if (orderStatus(first) !== 'hazirlaniyor') {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-3xl font-bold">Bu sipariş yola çıktı</h1>
        <p className="mt-2 text-muted">Yola çıkan ya da teslim edilen siparişler değiştirilemez.</p>
        <Link to={`/siparis/${first.id}`} className="mt-8 inline-block rounded-full bg-tomato px-6 py-3 font-semibold text-white hover:bg-tomato-dark">
          Siparişe dön
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-4xl font-bold">Siparişi düzenle</h1>
        <p className="mt-2 text-muted">
          {single ? `${describePizza(first.pizza)}: adedi ve teslimat bilgilerini değiştirebilirsin.` : `${orders.length} pizzanın teslimat bilgilerini değiştirebilirsin.`}
        </p>
      </header>
      <OrderForm
        initial={first}
        unitPrice={single ? first.total / first.quantity : 0}
        extraTotal={single ? 0 : orders.reduce((sum, order) => sum + order.total, 0)}
        hideQuantity={!single}
        submitLabel="Değişiklikleri kaydet"
        onCancel={() => navigate(`/siparis/${first.id}`)}
        onSubmit={(input) => {
          // Teslimat bilgileri siparişteki bütün pizzalara uygulanır; adet yalnızca tek pizzalık siparişte değişir.
          orders.forEach((order) => updateOrder(order.id, single ? input : { quantity: order.quantity, customer: input.customer }))
          showToast('Siparişin güncellendi')
          navigate(`/siparis/${first.id}`, { replace: true })
        }}
      />
    </div>
  )
}
