import type { BakeSetting, PizzaStep, PlacedTopping, ToppingDefinition, WorkshopIngredient } from '../interfaces/workshop'

export const workshopImage = (name: string) => `/images/atolye/${name}.webp`

export const PIZZA_STEPS: { id: PizzaStep; label: string; title: string; hint: string }[] = [
  { id: 'hamur', label: 'Hamur', title: 'Önce hamuru hazırlayalım', hint: 'Malzemeleri miksere sürükle veya üzerlerine dokun, miktarını seç. Hangilerini kullanacağın sana kalmış.' },
  { id: 'sos', label: 'Sos', title: 'Sırada domates sosu var', hint: 'Sos malzemelerini ocaktaki tencereye at ve miktarlarını seç.' },
  { id: 'malzeme', label: 'Malzemeler', title: 'Pizzanı süsle', hint: 'Bir malzemeyi tutup pizzanın üstüne getir ve bırak; bütün pizzaya serpilir. Kaldırmak için tepside tekrar dokun.' },
  { id: 'firin', label: 'Fırın', title: 'Fırın zamanı', hint: 'Zamanlayıcıdan süreyi, alttaki çubuktan sıcaklığı seç ve pizzayı fırına ver.' },
]

export const DOUGH_INGREDIENTS: WorkshopIngredient[] = [
  { id: 'un', name: 'Un', image: 'un', units: ['g', 'kg', 'su bardağı'], amount: 250, pour: { kind: 'pour', color: '#f4efe6' } },
  { id: 'su', name: 'Ilık su', image: 'su', units: ['ml', 'su bardağı', 'litre'], amount: 160, pour: { kind: 'pour', color: 'rgba(170, 210, 235, 0.8)' } },
  { id: 'maya', name: 'Kuru maya', image: 'maya', units: ['g', 'çay kaşığı', 'paket'], amount: 7, pour: { kind: 'sprinkle', color: '#c49a5c' } },
  { id: 'tuz', name: 'Tuz', image: 'tuz', units: ['çay kaşığı', 'g', 'tutam'], amount: 1, pour: { kind: 'sprinkle', color: '#ffffff' } },
  { id: 'zeytinyagi', name: 'Zeytinyağı', image: 'zeytinyagi', units: ['yemek kaşığı', 'ml', 'çay kaşığı'], amount: 2, pour: { kind: 'pour', color: '#c9a227' } },
  { id: 'seker', name: 'Şeker', image: 'seker', units: ['çay kaşığı', 'yemek kaşığı', 'g'], amount: 1, pour: { kind: 'sprinkle', color: '#fbfaf6' } },
]

export const SAUCE_INGREDIENTS: WorkshopIngredient[] = [
  { id: 'domates', name: 'Domates', image: 'domates', units: ['adet', 'g'], amount: 3, pour: { kind: 'drop', color: '#c2412d' } },
  { id: 'sarimsak', name: 'Sarımsak', image: 'sarimsak', units: ['diş'], amount: 2, pour: { kind: 'drop', color: '#f1e9d6' } },
  { id: 'kekik', name: 'Kekik', image: 'kekik', units: ['çay kaşığı', 'tutam'], amount: 1, pour: { kind: 'sprinkle', color: '#6f7d3c' } },
  { id: 'zeytinyagi', name: 'Zeytinyağı', image: 'zeytinyagi', units: ['yemek kaşığı', 'ml', 'çay kaşığı'], amount: 1, pour: { kind: 'pour', color: '#c9a227' } },
  { id: 'tuz', name: 'Tuz', image: 'tuz', units: ['tutam', 'çay kaşığı'], amount: 1, pour: { kind: 'sprinkle', color: '#ffffff' } },
]

export const TOPPINGS: ToppingDefinition[] = [
  { id: 'mozzarella', name: 'Mozzarella', image: 'mozzarella', layer: 'katman-mozzarella', unit: 'parça', count: 10, melts: true },
  { id: 'kasar', name: 'Kaşar', image: 'kasar', layer: 'katman-kasar', unit: 'g', count: 120, melts: true },
  { id: 'sucuk', name: 'Sucuk', image: 'sucuk', layer: 'katman-sucuk', unit: 'dilim', count: 13 },
  { id: 'mantar', name: 'Mantar', image: 'mantar', layer: 'katman-mantar', unit: 'dilim', count: 11 },
  { id: 'biber', name: 'Yeşil biber', image: 'biber', layer: 'katman-biber', unit: 'halka', count: 16 },
  { id: 'zeytin', name: 'Siyah zeytin', image: 'zeytin', layer: 'katman-zeytin', unit: 'halka', count: 15 },
  { id: 'domates-dilim', name: 'Domates', image: 'domates-dilim', layer: 'katman-domates', unit: 'dilim', count: 8 },
  { id: 'misir', name: 'Mısır', image: 'misir', layer: 'katman-misir', unit: 'yemek kaşığı', count: 3 },
  { id: 'feslegen', name: 'Fesleğen', image: 'feslegen', layer: 'katman-feslegen', unit: 'yaprak', count: 9 },
]

export const findTopping = (id: string) => TOPPINGS.find((item) => item.id === id)

export const formatAmount = (amount: number) => amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })

/** Fırın ayarının sınırları ve varsayılanı. */
export const BAKE_LIMITS = { minTemperature: 150, maxTemperature: 300, minMinutes: 1, maxMinutes: 60 }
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

/** Not kağıdı ve tarif için satırlar: malzemenin adı, kaç parça ve birimi. */
export function countToppings(list: PlacedTopping[]): { id: string; name: string; unit: string; count: number }[] {
  return normalizeToppings(list).flatMap((item) => {
    const topping = findTopping(item.toppingId)
    return topping ? [{ id: topping.id, name: topping.name, unit: topping.unit, count: item.count }] : []
  })
}
