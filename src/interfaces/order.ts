import type { BakeSetting, PlacedTopping } from './workshop'

export type PizzaSize = 'kucuk' | 'orta' | 'buyuk'
export type CrustType = 'ince' | 'klasik' | 'kalin'
/** `yok` artık menüde yok; eski siparişler okunabilsin diye tipte duruyor. */
export type SauceType = 'domates' | 'acili' | 'barbeku' | 'krema' | 'besamel' | 'ranch' | 'pesto' | 'balli-acili' | 'yok'

/** Müşterinin adım adım oluşturduğu pizza. */
export interface PizzaChoice {
  size: PizzaSize
  crust: CrustType
  sauce: SauceType
  /** Serpilme sırasıyla malzemeler. */
  toppings: PlacedTopping[]
  /** Serpilen baharatların kimlikleri (eski siparişlerde yoktur). */
  spices?: string[]
  bake: BakeSetting
}

/** Teslimat bilgileri. */
export interface Customer {
  name: string
  phone: string
  address: string
  /** Kuryeye veya mutfağa not; boş bırakılabilir. */
  note: string
}

export interface Order {
  id: string
  pizza: PizzaChoice
  /** Aynı pizzadan kaç tane. */
  quantity: number
  customer: Customer
  /** Sipariş verildiği andaki toplam tutar (TL). Fiyatlar sonradan değişse de sipariş tutarı korunur. */
  total: number
  /** Birlikte (aynı anda, aynı adrese) sipariş edilen pizzalar aynı grup kimliğini taşır; listede tek bir sipariş olarak görünür. */
  groupId?: string
  createdAt: string
  updatedAt: string
}

/** Sipariş verirken ve düzenlerken formdan gelen bilgiler. */
export interface OrderInput {
  quantity: number
  customer: Customer
}

export type OrderStatus = 'hazirlaniyor' | 'yolda' | 'teslim-edildi'
