import type { CrustType, PizzaChoice, PizzaSize, SauceType } from '../interfaces/order'
import type { BakeSetting, PizzaStep, PlacedTopping, ToppingDefinition } from '../interfaces/workshop'

export const workshopImage = (name: string) => `/images/atolye/${name}.webp`

export const PIZZA_STEPS: { id: PizzaStep; label: string; title: string; hint: string }[] = [
  { id: 'hamur', label: 'Hamur', title: 'Hamurunu seç', hint: 'Pizzanın boyunu ve hamur tipini seç; fiyat sağdaki fişe hemen yazılır.' },
  { id: 'sos', label: 'Sos', title: 'Sosunu seç', hint: 'Sekiz sostan birini seç; tencereden ya da kepçeden hamura dökülür.' },
  { id: 'malzeme', label: 'Malzemeler', title: 'Pizzanı süsle', hint: 'Bir malzemeyi tutup pizzanın üstüne getir ve bırak; bütün pizzaya serpilir. Kaldırmak için tepside tekrar dokun.' },
  { id: 'baharat', label: 'Baharat', title: 'Baharatını serp', hint: 'İstediğin baharatı pizzanın üstüne getir ve bırak. Baharat isteğe bağlıdır; istemezsen fırına götürebilirsin.' },
  { id: 'firin', label: 'Fırın', title: 'Fırın zamanı', hint: 'Pizzan taş fırında pişmeye hazır. Fırına ver düğmesine bas.' },
  { id: 'teslimat', label: 'Teslimat', title: 'Nereye getirelim?', hint: 'Teslimat bilgilerini yaz ve siparişini ver.' },
]

/** Menüdeki seçenekler: her biri fişte bir satır olur. */
export interface MenuOption<T extends string> {
  id: T
  name: string
  detail: string
  price: number
  /** Seçenek kartında gösterilen görsel (atölye görsel adı). */
  image?: string
}

/** Pizzanın boyu; taban fiyatı boya göre belirlenir. `scale` hamurun sahnedeki büyüklüğüdür. */
export const SIZES: (MenuOption<PizzaSize> & { scale: number })[] = [
  { id: 'kucuk', name: 'Küçük', detail: '25 cm, 1 kişilik', price: 90, scale: 0.8 },
  { id: 'orta', name: 'Orta', detail: '30 cm, 2 kişilik', price: 120, scale: 0.9 },
  { id: 'buyuk', name: 'Büyük', detail: '35 cm, 3-4 kişilik', price: 160, scale: 1 },
]

export const CRUSTS: MenuOption<CrustType>[] = [
  { id: 'ince', name: 'İnce hamur', detail: 'Çıtır ve hafif', price: 0, image: 'dilim-ince' },
  { id: 'klasik', name: 'Normal hamur', detail: 'Yumuşak, İtalyan usulü', price: 0, image: 'dilim-klasik' },
  { id: 'kalin', name: 'Kalın hamur', detail: 'Kenarları kabarık', price: 20, image: 'dilim-kalin' },
]

export const SAUCES: MenuOption<SauceType>[] = [
  { id: 'domates', name: 'Domates sosu', detail: 'Kekikli, sarımsaklı', price: 0 },
  { id: 'acili', name: 'Acı sos', detail: 'Pul biberli domates', price: 10 },
  { id: 'barbeku', name: 'Barbekü sosu', detail: 'Tütsülü, hafif tatlı', price: 20 },
  { id: 'krema', name: 'Krema sosu', detail: 'Kremalı, yumuşak', price: 20 },
  { id: 'besamel', name: 'Beşamel sos', detail: 'Sütlü, muskatlı', price: 20 },
  { id: 'ranch', name: 'Ranch sos', detail: 'Otlu, yoğurtlu', price: 20 },
  { id: 'pesto', name: 'Pesto sos', detail: 'Fesleğenli, çam fıstıklı', price: 30 },
  { id: 'balli-acili', name: 'Ballı acılı sos', detail: 'Tatlı ve acı', price: 20 },
]

/** Menüden kalkan sossuz seçenek; eski siparişlerin fişinde adı yazsın diye tutulur. */
const RETIRED_SAUCES: MenuOption<SauceType>[] = [{ id: 'yok', name: 'Sossuz', detail: 'Zeytinyağı sürülür', price: 0 }]

/** Domates sosu dışındaki sosların hamurun üstüne serilen katman görseli. */
export const SAUCE_LAYERS: Partial<Record<SauceType, string>> = {
  acili: 'sos-acili',
  barbeku: 'sos-barbeku',
  krema: 'sos-krema',
  besamel: 'sos-besamel',
  ranch: 'sos-ranch',
  pesto: 'sos-pesto',
  'balli-acili': 'sos-balli-acili',
}

export const TOPPINGS: ToppingDefinition[] = [
  { id: 'mozzarella', name: 'Mozzarella', image: 'mozzarella', layer: 'katman-mozzarella', unit: 'parça', price: 45, count: 10, melts: true },
  { id: 'kasar', name: 'Kaşar', image: 'kasar', layer: 'katman-kasar', unit: 'g', price: 45, count: 120, melts: true },
  { id: 'sucuk', name: 'Sucuk', image: 'sucuk', layer: 'katman-sucuk', unit: 'dilim', price: 55, count: 13 },
  { id: 'salam', name: 'Salam', image: 'salam', layer: 'katman-salam', unit: 'dilim', price: 55, count: 12 },
  { id: 'sosis', name: 'Sosis', image: 'sosis', layer: 'katman-sosis', unit: 'dilim', price: 55, count: 20 },
  { id: 'pepperoni', name: 'Pepperoni', image: 'pepperoni', layer: 'katman-pepperoni', unit: 'dilim', price: 55, count: 16 },
  { id: 'pastirma', name: 'Pastırma', image: 'pastirma', layer: 'katman-pastirma', unit: 'dilim', price: 80, count: 10 },
  { id: 'tavuk', name: 'Tavuk parçaları', image: 'tavuk', layer: 'katman-tavuk', unit: 'parça', price: 60, count: 14 },
  { id: 'karides', name: 'Karides', image: 'karides', layer: 'katman-karides', unit: 'adet', price: 80, count: 12 },
  { id: 'kavurma', name: 'Kavurma', image: 'kavurma', layer: 'katman-kavurma', unit: 'g', price: 80, count: 100 },
  { id: 'mantar', name: 'Mantar', image: 'mantar', layer: 'katman-mantar', unit: 'dilim', price: 30, count: 11 },
  { id: 'zeytin', name: 'Siyah zeytin', image: 'zeytin', layer: 'katman-zeytin', unit: 'halka', price: 25, count: 15 },
  { id: 'yesil-zeytin', name: 'Yeşil zeytin', image: 'yesil-zeytin', layer: 'katman-yesil-zeytin', unit: 'halka', price: 25, count: 15 },
  { id: 'biber', name: 'Yeşil biber', image: 'biber', layer: 'katman-biber', unit: 'halka', price: 15, count: 16 },
  { id: 'kirmizi-biber', name: 'Kırmızı biber', image: 'kirmizi-biber', layer: 'katman-kirmizi-biber', unit: 'dilim', price: 15, count: 14 },
  { id: 'sogan', name: 'Soğan', image: 'sogan', layer: 'katman-sogan', unit: 'halka', price: 15, count: 14 },
  { id: 'domates-dilim', name: 'Domates', image: 'domates-dilim', layer: 'katman-domates', unit: 'dilim', price: 15, count: 8 },
  { id: 'misir', name: 'Mısır', image: 'misir', layer: 'katman-misir', unit: 'yemek kaşığı', price: 15, count: 3 },
  { id: 'feslegen', name: 'Fesleğen', image: 'feslegen', layer: 'katman-feslegen', unit: 'yaprak', price: 15, count: 9 },
]

/** Fırından önce serpilen baharatlar; tepside küçük çelik kaselerde durur. */
export const SPICES: ToppingDefinition[] = [
  { id: 'kekik', name: 'Kekik', image: 'baharat-kekik', layer: 'serpme-kekik', unit: 'tutam', price: 10, count: 1 },
  { id: 'kuru-feslegen', name: 'Kuru fesleğen', image: 'baharat-kuru-feslegen', layer: 'serpme-kuru-feslegen', unit: 'tutam', price: 10, count: 1 },
  { id: 'sarimsak-tozu', name: 'Sarımsak tozu', image: 'baharat-sarimsak-tozu', layer: 'serpme-sarimsak-tozu', unit: 'tutam', price: 10, count: 1 },
  { id: 'karabiber', name: 'Karabiber', image: 'baharat-karabiber', layer: 'serpme-karabiber', unit: 'tutam', price: 10, count: 1 },
  { id: 'biberiye', name: 'Biberiye', image: 'baharat-biberiye', layer: 'serpme-biberiye', unit: 'tutam', price: 10, count: 1 },
  { id: 'pul-biber', name: 'Pul biber', image: 'baharat-pul-biber', layer: 'serpme-pul-biber', unit: 'tutam', price: 10, count: 1 },
  { id: 'kajun', name: 'Kajun baharatı', image: 'baharat-kajun', layer: 'serpme-kajun', unit: 'tutam', price: 10, count: 1 },
  { id: 'pizza-baharati', name: 'Pizza baharatı', image: 'baharat-pizza-baharati', layer: 'serpme-pizza-baharati', unit: 'tutam', price: 10, count: 1 },
]

export const findSpice = (id: string) => SPICES.find((item) => item.id === id)

export const findTopping = (id: string) => TOPPINGS.find((item) => item.id === id)

/** Menüdeki hazır pizzalar: ana sayfada gösterilir; doğrudan sepete eklenebilir ya da oluşturucuda bu seçimlerle açılıp değiştirilebilir. */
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
  /** Pizzanın fotoğrafı. */
  photo: string
}

const pizzaPhoto = (id: string) => `/images/pizzalar/${id}.webp`

export const PRESETS: PizzaPreset[] = [
  { id: 'margarita', name: 'Margarita', tag: 'Vejetaryen', description: 'Domates sosu, bol mozzarella ve taze fesleğen.', size: 'orta', crust: 'ince', sauce: 'domates', toppings: ['mozzarella', 'feslegen'], color: '#c7e3a6', photo: pizzaPhoto('margarita') },
  { id: 'sucuklu', name: 'Sucuklu', tag: 'Etli', description: 'Bol kaşar ve ince dilim sucuk.', size: 'orta', crust: 'klasik', sauce: 'domates', toppings: ['kasar', 'sucuk'], color: '#cdb487', photo: pizzaPhoto('sucuklu') },
  { id: 'bahce', name: 'Bahçe', tag: 'Vejetaryen', description: 'Domates, yeşil biber, siyah zeytin ve mısır.', size: 'orta', crust: 'klasik', sauce: 'domates', toppings: ['mozzarella', 'domates-dilim', 'biber', 'zeytin', 'misir'], color: '#72b065', photo: pizzaPhoto('bahce') },
  { id: 'mantarli', name: 'Mantarlı', tag: 'Etli', description: 'Krema sosu, bol mantar ve biraz kavurma.', size: 'orta', crust: 'ince', sauce: 'krema', toppings: ['mozzarella', 'mantar', 'kavurma'], color: '#f1b797', photo: pizzaPhoto('mantarli') },
  { id: 'atesli', name: 'Ateşli', tag: 'Acılı', description: 'Acı sos, pepperoni ve yeşil biber.', size: 'orta', crust: 'kalin', sauce: 'acili', toppings: ['kasar', 'pepperoni', 'biber'], color: '#d9482b', light: true, photo: pizzaPhoto('atesli') },
  { id: 'karisik', name: 'Karışık', tag: 'Etli', description: 'Hepsinden biraz: sucuk, kavurma, mantar, zeytin, biber, soğan ve mısır.', size: 'orta', crust: 'klasik', sauce: 'domates', toppings: ['mozzarella', 'sucuk', 'kavurma', 'mantar', 'zeytin', 'biber', 'kirmizi-biber', 'sogan', 'misir'], color: '#eb9b3f', photo: pizzaPhoto('karisik') },
]

/** Ana sayfanın başında dönen pizzalar: menüdekiler ve iki pizza daha. */
export const CAROUSEL: { id: string; name: string; photo: string; color: string; light?: boolean }[] = [
  ...PRESETS,
  { id: 'barbeku-tavuk', name: 'Barbekü tavuklu', photo: pizzaPhoto('barbeku-tavuk'), color: '#b5652f', light: true },
  { id: 'kremali-misir', name: 'Kremalı mısır', photo: pizzaPhoto('kremali-misir'), color: '#f2d06b' },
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
export const findSauce = (id: SauceType) => [...SAUCES, ...RETIRED_SAUCES].find((item) => item.id === id) ?? SAUCES[0]

/** Siparişin kısa adı, ör. "Orta boy pizza, ince hamur". */
export const describePizza = (pizza: Pick<PizzaChoice, 'size' | 'crust'>) =>
  `${findSize(pizza.size).name} boy pizza, ${findCrust(pizza.crust).name.toLocaleLowerCase('tr')}`

/** Pizzada seçilenlerin kısa listesi: sos · malzemeler · baharatlar (ör. "Domates sosu · Mozzarella, Fesleğen · Kekik"). */
export function pizzaSummary(pizza: Pick<PizzaChoice, 'sauce' | 'toppings' | 'spices'>): string {
  const toppings = normalizeToppings(pizza.toppings)
    .map((item) => findTopping(item.toppingId)?.name)
    .filter(Boolean)
    .join(', ')
  const spices = (pizza.spices ?? [])
    .map((id) => findSpice(id)?.name)
    .filter(Boolean)
    .join(', ')
  return [findSauce(pizza.sauce).name, toppings, spices].filter(Boolean).join(' · ')
}

/** Tutarı "250 ₺" biçiminde yazar. */
export const formatPrice = (amount: number) => `${amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`

type PricedPizza = Pick<PizzaChoice, 'size' | 'crust' | 'sauce' | 'toppings'> & { spices?: string[] }

/**
 * Fiyatlandırma mantığı:
 * - Taban fiyat boya göre (hamur, peynirsiz). Kalın hamur ek ücretlidir.
 * - Malzemeler türüne göre aynı fiyat grubundadır: sebzeler 15, zeytin 25, mantar 30, peynirler 45,
 *   şarküteri 55, tavuk 60, kavurma / pastırma / karides 80 ₺. Benzer malzeme seçmek fiyatı değiştirmez.
 * - Menüdeki bir pizzanın sosu ve malzemeleri birebir seçilirse (menüden ya da oluşturucuda) menü indirimi uygulanır;
 *   hazır pizza hiçbir zaman parçalarının toplamından pahalı olmaz.
 */
export const MENU_DISCOUNT_RATE = 0.1

/** Sosu ve malzemeleri menüdeki bir pizzayla aynıysa o pizza. */
export function matchPreset(pizza: Pick<PizzaChoice, 'sauce' | 'toppings'>): PizzaPreset | undefined {
  const ids = normalizeToppings(pizza.toppings)
    .map((item) => item.toppingId)
    .sort()
    .join(',')
  return PRESETS.find((preset) => preset.sauce === pizza.sauce && [...preset.toppings].sort().join(',') === ids)
}

/** Menü indirimi tutarı (boy, sos ve malzemeler üzerinden; 5 ₺'ye yuvarlanır). Menüdeki bir pizza değilse 0. */
export function menuDiscount(pizza: PricedPizza): number {
  if (!matchPreset(pizza)) return 0
  const toppings = normalizeToppings(pizza.toppings).reduce((sum, item) => sum + (findTopping(item.toppingId)?.price ?? 0), 0)
  const menuPart = findSize(pizza.size).price + findSauce(pizza.sauce).price + toppings
  return menuPart - Math.round((menuPart * (1 - MENU_DISCOUNT_RATE)) / 5) * 5
}

/** Bir pizzanın fiyatı: boy + hamur + sos + her malzeme + her baharat, varsa menü indirimi düşülerek. */
export function pizzaPrice(pizza: PricedPizza): number {
  const toppings = normalizeToppings(pizza.toppings).reduce((sum, item) => sum + (findTopping(item.toppingId)?.price ?? 0), 0)
  const spices = (pizza.spices ?? []).reduce((sum, id) => sum + (findSpice(id)?.price ?? 0), 0)
  return findSize(pizza.size).price + findCrust(pizza.crust).price + findSauce(pizza.sauce).price + toppings + spices - menuDiscount(pizza)
}

/** Toplu sipariş indirimi: 5 ve daha fazla pizzada yüzde 15. */
export const BULK_DISCOUNT = { minQuantity: 5, rate: 0.15 }
export const discountRate = (quantity: number) => (quantity >= BULK_DISCOUNT.minQuantity ? BULK_DISCOUNT.rate : 0)

/** Adet ve indirimle birlikte ödenecek tutar (tam liraya yuvarlanır). */
export const lineTotal = (unitPrice: number, quantity: number) => Math.round(unitPrice * quantity * (1 - discountRate(quantity)))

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
