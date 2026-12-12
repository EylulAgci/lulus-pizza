import { discountRate, lineTotal, pizzaPrice } from '../data/pizzaWorkshop'
import type { Customer, Order, OrderInput, OrderStatus, PizzaChoice } from '../interfaces/order'

const STORAGE_KEY = 'lulus:orders'

function save(orders: Order[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
}

/** Bütün siparişler, en yenisi başta. */
export function getOrders(): Order[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return []
  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? (data as Order[]) : []
  } catch {
    return []
  }
}

export function getOrder(id: string): Order | undefined {
  return getOrders().find((order) => order.id === id)
}

export const orderTotal = (pizza: PizzaChoice, quantity: number) => lineTotal(pizzaPrice(pizza), quantity)

export function createOrder(pizza: PizzaChoice, input: OrderInput, groupId?: string): Order {
  const now = new Date().toISOString()
  const order: Order = { id: crypto.randomUUID(), pizza, ...input, total: orderTotal(pizza, input.quantity), groupId, createdAt: now, updatedAt: now }
  save([order, ...getOrders()])
  return order
}

/** Birkaç pizzayı tek bir sipariş olarak kaydeder: hepsi aynı adrese gider ve aynı grup kimliğini taşır. */
export function createGroupOrder(items: { pizza: PizzaChoice; quantity: number }[], customer: Customer): Order[] {
  const groupId = crypto.randomUUID()
  return items.map((item) => createOrder(item.pizza, { quantity: item.quantity, customer }, groupId))
}

/** Bir siparişle birlikte verilen bütün pizzalar (kendisi dahil), listedeki sırasıyla. */
export function getOrderGroup(id: string): Order[] {
  const orders = getOrders()
  const order = orders.find((item) => item.id === id)
  if (!order) return []
  return order.groupId ? orders.filter((item) => item.groupId === order.groupId).reverse() : [order]
}

/** Siparişleri gruplar: birlikte verilen pizzalar tek bir satırda durur. En yeni sipariş başta. */
export function groupOrders(orders: Order[]): Order[][] {
  const groups = new Map<string, Order[]>()
  for (const order of orders) {
    const key = order.groupId ?? order.id
    groups.set(key, [...(groups.get(key) ?? []), order])
  }
  return [...groups.values()].map((group) => group.reverse())
}

/** Adet ve teslimat bilgilerini günceller; adet değişince tutar yeniden hesaplanır. */
export function updateOrder(id: string, input: OrderInput): Order | undefined {
  const orders = getOrders()
  const index = orders.findIndex((order) => order.id === id)
  if (index === -1) return undefined
  const current = orders[index]
  // Birim fiyat sipariş anındaki tutardan bulunur; menü fiyatları sonradan değişse de sipariş eski fiyatla kalır.
  // Siparişin kendi birim fiyatı korunur (indirim varsa önce geri eklenir); fiyat listesi sonradan değişse de etkilenmez.
  const unitPrice = current.total / current.quantity / (1 - discountRate(current.quantity))
  const updated: Order = { ...current, ...input, total: lineTotal(unitPrice, input.quantity), updatedAt: new Date().toISOString() }
  orders[index] = updated
  save(orders)
  return updated
}

export function deleteOrder(id: string): boolean {
  const orders = getOrders()
  const rest = orders.filter((order) => order.id !== id)
  if (rest.length === orders.length) return false
  save(rest)
  return true
}

/** Siparişin durumu, verildiği andan bu yana geçen süreye göre: ilk 15 dakika hazırlanır, 45. dakikaya kadar yoldadır. */
export function orderStatus(order: Order, now = Date.now()): OrderStatus {
  const minutes = (now - new Date(order.createdAt).getTime()) / 60000
  if (minutes < 15) return 'hazirlaniyor'
  if (minutes < 45) return 'yolda'
  return 'teslim-edildi'
}

export const STATUS_LABELS: Record<OrderStatus, { label: string; badge: string }> = {
  hazirlaniyor: { label: 'Hazırlanıyor', badge: 'bg-amber-100 text-amber-800' },
  yolda: { label: 'Yolda', badge: 'bg-sky-100 text-sky-800' },
  'teslim-edildi': { label: 'Teslim edildi', badge: 'bg-emerald-100 text-emerald-800' },
}

/** Sipariş zamanını "11 Aralık 14:30" biçiminde yazar. */
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
