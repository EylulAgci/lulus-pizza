import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import OrderForm from '../components/OrderForm'
import { useToast } from '../context/toastContext'
import { describePizza } from '../data/pizzaWorkshop'
import { getOrder, orderStatus, updateOrder } from '../services/orderStorage'
import NotFoundPage from './NotFoundPage'

export default function EditOrderPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [order] = useState(() => getOrder(id))

  if (!order) return <NotFoundPage message="Düzenlemek istediğin sipariş bulunamadı." />

  if (orderStatus(order) === 'teslim-edildi') {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-3xl font-bold">Bu sipariş teslim edildi</h1>
        <p className="mt-2 text-muted">Teslim edilen siparişler değiştirilemez.</p>
        <Link to={`/siparis/${order.id}`} className="mt-8 inline-block rounded-full bg-tomato px-6 py-3 font-semibold text-white hover:bg-tomato-dark">
          Siparişe dön
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-4xl font-bold">Siparişi düzenle</h1>
        <p className="mt-2 text-muted">{describePizza(order.pizza)}: adedi ve teslimat bilgilerini değiştirebilirsin.</p>
      </header>
      <OrderForm
        initial={order}
        unitPrice={order.total / order.quantity}
        submitLabel="Değişiklikleri kaydet"
        onCancel={() => navigate(`/siparis/${order.id}`)}
        onSubmit={(input) => {
          updateOrder(order.id, input)
          showToast('Siparişin güncellendi')
          navigate(`/siparis/${order.id}`, { replace: true })
        }}
      />
    </div>
  )
}
