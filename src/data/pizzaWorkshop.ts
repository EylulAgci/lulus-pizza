import type { PizzaStep, PlacedTopping, ToppingDefinition, WorkshopIngredient } from '../interfaces/workshop'

export const workshopImage = (name: string) => `/images/atolye/${name}.webp`

export const PIZZA_STEPS: { id: PizzaStep; label: string; title: string; hint: string }[] = [
  { id: 'hamur', label: 'Hamur', title: 'Önce hamuru hazırlayalım', hint: 'Malzemeleri miksere sürükle veya üzerlerine dokun, miktarını seç. Un, su ve maya olmadan hamur olmaz.' },
  { id: 'sos', label: 'Sos', title: 'Sırada domates sosu var', hint: 'Sos malzemelerini ocaktaki tencereye at ve miktarlarını seç.' },
  { id: 'malzeme', label: 'Malzemeler', title: 'Pizzanı süsle', hint: 'Bir malzemeyi tutup pizzanın üstüne getir ve bırak; bütün pizzaya serpilir. Kaldırmak için tekrar dokun.' },
  { id: 'firin', label: 'Fırın', title: 'Fırına hazır', hint: 'Pizzayı fırına ver ve pişmesini bekle.' },
]

export const DOUGH_INGREDIENTS: WorkshopIngredient[] = [
  { id: 'un', name: 'Un', image: 'un', units: ['g', 'kg', 'su bardağı'], amount: 250 },
  { id: 'su', name: 'Ilık su', image: 'su', units: ['ml', 'su bardağı', 'litre'], amount: 160 },
  { id: 'maya', name: 'Kuru maya', image: 'maya', units: ['g', 'çay kaşığı', 'paket'], amount: 7 },
  { id: 'tuz', name: 'Tuz', image: 'tuz', units: ['çay kaşığı', 'g', 'tutam'], amount: 1 },
  { id: 'zeytinyagi', name: 'Zeytinyağı', image: 'zeytinyagi', units: ['yemek kaşığı', 'ml', 'çay kaşığı'], amount: 2 },
]
export const REQUIRED_DOUGH = ['un', 'su', 'maya']

export const SAUCE_INGREDIENTS: WorkshopIngredient[] = [
  { id: 'domates', name: 'Domates', image: 'domates', units: ['adet', 'g'], amount: 3 },
  { id: 'sarimsak', name: 'Sarımsak', image: 'sarimsak', units: ['diş'], amount: 2 },
  { id: 'kekik', name: 'Kekik', image: 'kekik', units: ['çay kaşığı', 'tutam'], amount: 1 },
  { id: 'zeytinyagi', name: 'Zeytinyağı', image: 'zeytinyagi', units: ['yemek kaşığı', 'ml', 'çay kaşığı'], amount: 1 },
  { id: 'tuz', name: 'Tuz', image: 'tuz', units: ['tutam', 'çay kaşığı'], amount: 1 },
]
export const REQUIRED_SAUCE = ['domates']

export const TOPPINGS: ToppingDefinition[] = [
  { id: 'mozzarella', name: 'Mozzarella', image: 'mozzarella', unit: 'parça', size: 0.18, count: 11, melts: true },
  { id: 'kasar', name: 'Kaşar', image: 'kasar', unit: 'tutam', size: 0.19, count: 14, melts: true },
  { id: 'sucuk', name: 'Sucuk', image: 'sucuk', unit: 'dilim', size: 0.145, count: 12 },
  { id: 'mantar', name: 'Mantar', image: 'mantar', unit: 'dilim', size: 0.155, count: 10 },
  { id: 'biber', name: 'Yeşil biber', image: 'biber', unit: 'halka', size: 0.11, count: 12 },
  { id: 'zeytin', name: 'Siyah zeytin', image: 'zeytin', unit: 'halka', size: 0.09, count: 12 },
  { id: 'domates-dilim', name: 'Domates', image: 'domates-dilim', unit: 'dilim', size: 0.165, count: 8 },
  { id: 'misir', name: 'Mısır', image: 'misir', unit: 'tutam', size: 0.11, count: 12 },
  { id: 'feslegen', name: 'Fesleğen', image: 'feslegen', unit: 'yaprak', size: 0.13, count: 7 },
]

export const findTopping = (id: string) => TOPPINGS.find((item) => item.id === id)

export const formatAmount = (amount: number) => amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })

/** Parçaları malzeme türüne göre sayar. */
export function countToppings(pieces: PlacedTopping[]): { id: string; name: string; unit: string; count: number }[] {
  return TOPPINGS.map((topping) => ({
    id: topping.id,
    name: topping.name,
    unit: topping.unit,
    count: pieces.filter((piece) => piece.toppingId === topping.id).length,
  })).filter((row) => row.count > 0)
}

/** Aynı malzeme her seferinde aynı düzende serpilsin diye basit, tohumlu bir rastgele sayı üreteci. */
function seeded(text: string) {
  let seed = [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7)
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
/** Parçaların serpildiği dairenin yarıçapı (pizza çapına oranla); kenar hamuru boş kalır. */
const SPREAD_RADIUS = 0.33

/**
 * Bir malzemeyi bütün pizzaya eşit dağılımla serper (ayçiçeği düzeni).
 * Her malzemenin düzeni biraz döndürülüp oynatılır ki katmanlar birbirinin üstüne tam denk gelmesin.
 */
export function spreadTopping(topping: ToppingDefinition, makeId: () => string): PlacedTopping[] {
  const random = seeded(topping.id)
  const turn = random() * Math.PI * 2
  return Array.from({ length: topping.count }, (_, index) => {
    const distance = SPREAD_RADIUS * Math.sqrt((index + 0.5) / topping.count)
    const angle = index * GOLDEN_ANGLE + turn
    return {
      id: makeId(),
      toppingId: topping.id,
      x: 0.5 + Math.cos(angle) * distance + (random() - 0.5) * 0.03,
      y: 0.5 + Math.sin(angle) * distance + (random() - 0.5) * 0.03,
      rotation: Math.round(random() * 360),
    }
  })
}
