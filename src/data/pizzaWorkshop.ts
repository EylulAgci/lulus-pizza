import type { CrustType, PizzaChoice, PizzaSize, SauceType } from '../interfaces/order'
import type { BakeSetting, PizzaStep, PlacedTopping, ToppingDefinition } from '../interfaces/workshop'

export const workshopImage = (name: string) => `/images/atolye/${name}.webp`

export const PIZZA_STEPS: { id: PizzaStep; label: string; title: string; hint: string }[] = [
  { id: 'hamur', label: 'Hamur', title: 'Hamurunu seç', hint: 'Pizzanın boyunu ve hamur tipini seç; fiyat sağdaki fişe hemen yazılır.' },
  { id: 'sos', label: 'Sos', title: 'Sosunu seç', hint: 'Klasik, acılı ya da sossuz; seçtiğin sos hamura dökülür.' },
  { id: 'malzeme', label: 'Malzemeler', title: 'Pizzanı süsle', hint: 'Bir malzemeyi tutup pizzanın üstüne getir ve bırak; bütün pizzaya serpilir. Kaldırmak için tepside tekrar dokun.' },
  { id: 'firin', label: 'Fırın', title: 'Fırın zamanı', hint: 'Nasıl pişsin? Süreyi zamanlayıcıdan, sıcaklığı termometreden seç ve pizzayı fırına ver.' },
  { id: 'teslimat', label: 'Teslimat', title: 'Nereye getirelim?', hint: 'Teslimat bilgilerini yaz ve siparişini ver.' },
]

/** Menüdeki seçenekler: her biri fişte bir satır olur. */
export interface MenuOption<T extends string> {
  id: T
  name: string
  detail: string
  price: number
}

/** Pizzanın boyu; taban fiyatı boya göre belirlenir. `scale` hamurun sahnedeki büyüklüğüdür. */
export const SIZES: (MenuOption<PizzaSize> & { scale: number })[] = [
  { id: 'kucuk', name: 'Küçük', detail: '25 cm, 1 kişilik', price: 190, scale: 0.72 },
  { id: 'orta', name: 'Orta', detail: '30 cm, 2 kişilik', price: 250, scale: 0.86 },
  { id: 'buyuk', name: 'Büyük', detail: '35 cm, 3-4 kişilik', price: 310, scale: 1 },
]

export const CRUSTS: MenuOption<CrustType>[] = [
  { id: 'ince', name: 'İnce hamur', detail: 'Çıtır ve hafif', price: 0 },
  { id: 'klasik', name: 'Klasik hamur', detail: 'Yumuşak, İtalyan usulü', price: 0 },
  { id: 'kalin', name: 'Kalın kenar', detail: 'Kenarları kabarık', price: 25 },
]

export const SAUCES: MenuOption<SauceType>[] = [
  { id: 'domates', name: 'Domates sosu', detail: 'Kekikli, sarımsaklı', price: 0 },
  { id: 'acili', name: 'Acılı domates sosu', detail: 'Pul biberli', price: 10 },
  { id: 'yok', name: 'Sossuz', detail: 'Zeytinyağı sürülür', price: 0 },
]

export const TOPPINGS: ToppingDefinition[] = [
  { id: 'mozzarella', name: 'Mozzarella', image: 'mozzarella', layer: 'katman-mozzarella', unit: 'parça', price: 45, count: 10, melts: true },
  { id: 'kasar', name: 'Kaşar', image: 'kasar', layer: 'katman-kasar', unit: 'g', price: 40, count: 120, melts: true },
  { id: 'sucuk', name: 'Sucuk', image: 'sucuk', layer: 'katman-sucuk', unit: 'dilim', price: 55, count: 13 },
  { id: 'mantar', name: 'Mantar', image: 'mantar', layer: 'katman-mantar', unit: 'dilim', price: 30, count: 11 },
  { id: 'biber', name: 'Yeşil biber', image: 'biber', layer: 'katman-biber', unit: 'halka', price: 20, count: 16 },
  { id: 'zeytin', name: 'Siyah zeytin', image: 'zeytin', layer: 'katman-zeytin', unit: 'halka', price: 25, count: 15 },
  { id: 'domates-dilim', name: 'Domates', image: 'domates-dilim', layer: 'katman-domates', unit: 'dilim', price: 20, count: 8 },
  { id: 'misir', name: 'Mısır', image: 'misir', layer: 'katman-misir', unit: 'yemek kaşığı', price: 20, count: 3 },
  { id: 'feslegen', name: 'Fesleğen', image: 'feslegen', layer: 'katman-feslegen', unit: 'yaprak', price: 15, count: 9 },
]

export const findTopping = (id: string) => TOPPINGS.find((item) => item.id === id)

/** Menüdeki hazır pizzalar: ana sayfada gösterilir, "Bununla başla" denince oluşturucu bu seçimlerle açılır. */
export interface PizzaPreset {
  id: string
  name: string
  tag: 'Vejetaryen' | 'Etli' | 'Acılı'
  description: string
  size: PizzaSize
  crust: CrustType
  sauce: SauceType
  toppings: string[]
  /** Ana sayfada pizzanın arkasındaki renk. */
  color: string
  /** Bu renk üstünde yazılar açık renkli mi? */
  light?: boolean
}

export const PRESETS: PizzaPreset[] = [
  { id: 'margarita', name: 'Margarita', tag: 'Vejetaryen', description: 'Domates sosu, mozzarella ve taze fesleğen.', size: 'orta', crust: 'ince', sauce: 'domates', toppings: ['mozzarella', 'domates-dilim', 'feslegen'], color: '#c7e3a6' },
  { id: 'sucuklu', name: 'Sucuklu', tag: 'Etli', description: 'Bol kaşar ve ince dilim sucuk.', size: 'orta', crust: 'klasik', sauce: 'domates', toppings: ['kasar', 'sucuk'], color: '#cdb487' },
  { id: 'bahce', name: 'Bahçe', tag: 'Vejetaryen', description: 'Biber, domates, zeytin ve mısır.', size: 'orta', crust: 'klasik', sauce: 'domates', toppings: ['mozzarella', 'biber', 'domates-dilim', 'zeytin', 'misir'], color: '#72b065' },
  { id: 'mantarli', name: 'Mantarlı', tag: 'Vejetaryen', description: 'Mozzarella, mantar ve fesleğen.', size: 'orta', crust: 'ince', sauce: 'yok', toppings: ['mozzarella', 'mantar', 'feslegen'], color: '#f1b797' },
  { id: 'atesli', name: 'Ateşli', tag: 'Acılı', description: 'Acılı sos, sucuk ve yeşil biber.', size: 'orta', crust: 'kalin', sauce: 'acili', toppings: ['kasar', 'sucuk', 'biber'], color: '#d9482b', light: true },
  { id: 'karisik', name: 'Karışık', tag: 'Etli', description: 'Hepsinden biraz: sucuk, mantar, biber, zeytin, mısır.', size: 'buyuk', crust: 'klasik', sauce: 'domates', toppings: ['mozzarella', 'sucuk', 'mantar', 'biber', 'zeytin', 'misir'], color: '#eb9b3f' },
]

export const findPreset = (id: string | null) => PRESETS.find((item) => item.id === id)

/** Hazır pizzanın malzemeleri, pizzaya serpilmiş halleriyle. */
export const presetToppings = (preset: PizzaPreset): PlacedTopping[] =>
  preset.toppings.flatMap((id) => {
    const topping = findTopping(id)
    return topping ? [{ toppingId: id, count: topping.count }] : []
  })

export const findSize = (id: PizzaSize) => SIZES.find((item) => item.id === id) ?? SIZES[1]
export const findCrust = (id: CrustType) => CRUSTS.find((item) => item.id === id) ?? CRUSTS[1]
export const findSauce = (id: SauceType) => SAUCES.find((item) => item.id === id) ?? SAUCES[0]

/** Siparişin kısa adı, ör. "Orta boy pizza, ince hamur". */
export const describePizza = (pizza: Pick<PizzaChoice, 'size' | 'crust'>) =>
  `${findSize(pizza.size).name} boy pizza, ${findCrust(pizza.crust).name.toLocaleLowerCase('tr')}`

/** Tutarı "250 ₺" biçiminde yazar. */
export const formatPrice = (amount: number) => `${amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`

/** Bir pizzanın fiyatı: boy + hamur + sos + her malzeme. */
export function pizzaPrice(pizza: Pick<PizzaChoice, 'size' | 'crust' | 'sauce' | 'toppings'>): number {
  const toppings = normalizeToppings(pizza.toppings).reduce((sum, item) => sum + (findTopping(item.toppingId)?.price ?? 0), 0)
  return findSize(pizza.size).price + findCrust(pizza.crust).price + findSauce(pizza.sauce).price + toppings
}

/** Fırın ayarının sınırları ve varsayılanı. */
export const BAKE_LIMITS = { minTemperature: 100, maxTemperature: 300, minMinutes: 1, maxMinutes: 60 }
export const DEFAULT_BAKE: BakeSetting = { temperature: 250, minutes: 12 }

/**
 * Pişme derecesi: sıcaklık x süre, ideal ayara (250 °C, 12 dk) oranlanır.
 * Çok düşükse hamur soluk kalır, çok yüksekse kenarlar yanar.
 */
export function doneness({ temperature, minutes }: BakeSetting): 'pale' | 'ok' | 'burnt' {
  const ratio = (temperature * minutes) / (DEFAULT_BAKE.temperature * DEFAULT_BAKE.minutes)
  if (ratio < 0.6) return 'pale'
  if (ratio > 1.7) return 'burnt'
  return 'ok'
}

/**
 * Eski sürümde pizza parçaları tek tek saklanıyordu ({ toppingId, x, y }).
 * Böyle bir kayıt gelirse aynı malzemeleri sayarak yeni biçime çevirir.
 */
export function normalizeToppings(list: unknown[]): PlacedTopping[] {
  const result: PlacedTopping[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object' || !('toppingId' in item)) continue
    const toppingId = String((item as { toppingId: unknown }).toppingId)
    const count = 'count' in item ? Number((item as { count: unknown }).count) : 1
    const existing = result.find((row) => row.toppingId === toppingId)
    if (existing) existing.count += 'count' in item ? 0 : 1
    else result.push({ toppingId, count })
  }
  return result
}

/** Fiş için satırlar: malzemenin adı, kaç parça, birimi ve fiyatı. */
export function countToppings(list: PlacedTopping[]): { id: string; name: string; unit: string; count: number; price: number }[] {
  return normalizeToppings(list).flatMap((item) => {
    const topping = findTopping(item.toppingId)
    return topping ? [{ id: topping.id, name: topping.name, unit: topping.unit, count: item.count, price: topping.price }] : []
  })
}
