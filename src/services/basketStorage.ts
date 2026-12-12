import { useSyncExternalStore } from 'react'
import { lineTotal, pizzaPrice } from '../data/pizzaWorkshop'
import type { Customer, PizzaChoice } from '../interfaces/order'

/** Sepette bekleyen, henüz sipariş edilmemiş bir pizza. */
export interface BasketItem {
  pizza: PizzaChoice
  quantity: number
}

const BASKET_KEY = 'lulus:sepet'
const DRAFT_KEY = 'lulus:adres'
const CHANGE_EVENT = 'lulus:sepet-degisti'

let cache: BasketItem[] | null = null

function read(): BasketItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(BASKET_KEY) ?? '[]')
    return Array.isArray(data) ? (data as BasketItem[]) : []
  } catch {
    return []
  }
}

export function getBasket(): BasketItem[] {
  if (cache === null) cache = read()
  return cache
}

export function saveBasket(items: BasketItem[]): void {
  cache = items
  localStorage.setItem(BASKET_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export const addToBasket = (item: BasketItem) => saveBasket([...getBasket(), item])

function subscribe(callback: () => void) {
  // Başka bir sekmede değişirse de güncellenir.
  const onStorage = (event: StorageEvent) => {
    if (event.key === BASKET_KEY) {
      cache = null
      callback()
    }
  }
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', onStorage)
  }
}

/** Sepeti okur; sepet değişince (başka bir sayfadan bile) bileşen yenilenir. */
export function useBasket(): [BasketItem[], (items: BasketItem[]) => void] {
  const items = useSyncExternalStore(subscribe, getBasket)
  return [items, saveBasket]
}

export const basketTotal = (items: BasketItem[]) => items.reduce((sum, item) => sum + lineTotal(pizzaPrice(item.pizza), item.quantity), 0)

/** Yazılmış ama henüz gönderilmemiş teslimat bilgileri: yeni bir pizza tasarlanırken kaybolmasın diye saklanır. */
export function getCustomerDraft(): Customer | undefined {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as Customer) : undefined
  } catch {
    return undefined
  }
}

export function saveCustomerDraft(customer: Customer): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(customer))
}
