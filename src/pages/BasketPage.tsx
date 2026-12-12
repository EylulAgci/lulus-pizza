import { Link, useNavigate } from 'react-router'
import OrderForm from '../components/OrderForm'
import PizzaPreview from '../components/workshop/PizzaPreview'
import { useToast } from '../context/toastContext'
import { describePizza, findSauce, findSpice, findTopping, formatPrice, lineTotal, normalizeToppings, pizzaPrice } from '../data/pizzaWorkshop'
import { basketTotal, getCustomerDraft, saveCustomerDraft, useBasket } from '../services/basketStorage'
import { createGroupOrder } from '../services/orderStorage'

const MAX_QUANTITY = 10
const stepButton = 'grid h-8 w-8 place-items-center rounded-full border border-line bg-white font-bold transition hover:border-ink disabled:opacity-40'

/** Sepet: hazır ya da tasarlanmış pizzalar burada toplanır; adres bir kez yazılır ve hepsi tek sipariş olarak verilir. */
export default function BasketPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [basket, setBasket] = useBasket()
  const draft = getCustomerDraft()

  const setQuantity = (index: number, quantity: number) => setBasket(basket.map((item, i) => (i === index ? { ...item, quantity } : item)))

  if (basket.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-line bg-paper px-6 py-14 text-center">
        <h1 className="text-3xl font-bold">Sepetin boş</h1>
        <p className="mt-2 text-muted">Menüden hazır bir pizza ekleyebilir ya da kendi pizzanı tasarlayabilirsin.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/siparis/olustur" className="rounded-full bg-tomato px-5 py-3 font-semibold text-white hover:bg-tomato-dark">
            Pizzanı oluştur
          </Link>
          <Link to="/#menu" className="rounded-full border border-line bg-paper px-5 py-3 font-semibold hover:border-ink">
            Menüye göz at
          </Link>
        </div>
        <Link to="/siparislerim" className="mt-6 inline-block text-sm font-semibold text-muted underline-offset-4 hover:underline">
          Verdiğim siparişler
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Sepetim</h1>
          <p className="mt-2 text-muted">Adresi bir kez yaz; sepetteki bütün pizzalar tek bir sipariş olarak gelir.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/siparislerim" className="rounded-full border border-line bg-paper px-5 py-3 font-semibold hover:border-ink">
            Verdiğim siparişler
          </Link>
          <Link to="/siparis/olustur" className="rounded-full bg-saffron px-5 py-3 font-semibold text-forest hover:bg-saffron/85">
            + Bir pizza daha tasarla
          </Link>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <ul className="space-y-4">
          {basket.map((item, index) => {
            const { pizza } = item
            const toppingNames = normalizeToppings(pizza.toppings)
              .map((row) => findTopping(row.toppingId)?.name)
              .filter(Boolean)
              .join(', ')
            const spiceNames = (pizza.spices ?? [])
              .map((id) => findSpice(id)?.name)
              .filter(Boolean)
              .join(', ')
            return (
              <li key={index} className="flex flex-col gap-4 rounded-3xl border border-line bg-paper p-4 sm:flex-row sm:items-center">
                <PizzaPreview build={{ toppings: pizza.toppings, spices: pizza.spices }} sauce={pizza.sauce} baked className="mx-auto w-28 shrink-0 sm:mx-0" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold">{describePizza(pizza)}</h2>
                  <dl className="mt-1 space-y-0.5 text-sm text-ink/80">
                    <div>
                      <dt className="inline font-semibold">Sos: </dt>
                      <dd className="inline">{findSauce(pizza.sauce).name}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Malzemeler: </dt>
                      <dd className="inline">{toppingNames || 'yok'}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Baharatlar: </dt>
                      <dd className="inline">{spiceNames || 'yok'}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link to={`/siparis/olustur?duzenle=${index}`} className="rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-cream hover:bg-ink/85">
                      Pizzayı düzenle
                    </Link>
                    <button
                      type="button"
                      onClick={() => setBasket(basket.filter((_, i) => i !== index))}
                      className="rounded-full border border-tomato px-4 py-1.5 text-sm font-bold text-tomato hover:bg-tomato hover:text-white"
                    >
                      Sepetten çıkar
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-2" role="group" aria-label={`${describePizza(pizza)} adedi`}>
                    <button type="button" className={stepButton} onClick={() => setQuantity(index, item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Bir azalt">
                      −
                    </button>
                    <output aria-live="polite" className="w-6 text-center font-bold">
                      {item.quantity}
                    </output>
                    <button type="button" className={stepButton} onClick={() => setQuantity(index, item.quantity + 1)} disabled={item.quantity >= MAX_QUANTITY} aria-label="Bir artır">
                      +
                    </button>
                  </div>
                  <p className="text-xl font-bold">{formatPrice(lineTotal(pizzaPrice(pizza), item.quantity))}</p>
                </div>
              </li>
            )
          })}
        </ul>

        <OrderForm
          initial={draft ? { quantity: 1, customer: draft } : undefined}
          unitPrice={0}
          extraTotal={basketTotal(basket)}
          hideQuantity
          submitLabel="Siparişi ver"
          onCustomerChange={saveCustomerDraft}
          onSubmit={(input) => {
            const orders = createGroupOrder(basket, input.customer)
            setBasket([])
            showToast('Siparişin alındı, afiyet olsun!')
            navigate(`/siparis/${orders[0].id}`)
          }}
        />
      </div>
    </div>
  )
}
