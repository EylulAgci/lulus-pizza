import type { PizzaStep, PlacedTopping, ToppingDefinition, WorkshopIngredient } from '../interfaces/workshop'

export const workshopImage = (name: string) => `/images/atolye/${name}.webp`

export const PIZZA_STEPS: { id: PizzaStep; label: string; title: string; hint: string }[] = [
  { id: 'hamur', label: 'Hamur', title: 'Önce hamuru hazırlayalım', hint: 'Malzemeleri kaseye sürükle veya üzerlerine dokun. Un, su ve maya olmadan hamur olmaz.' },
  { id: 'sos', label: 'Sos', title: 'Sırada domates sosu var', hint: 'Sos malzemelerini tencereye at, sonra kaşıkla karıştır.' },
  { id: 'acma', label: 'Açma', title: 'Hamuru açma zamanı', hint: 'Hamuru merdaneyle aç, ardından sosu üzerine dök.' },
  { id: 'malzeme', label: 'Malzemeler', title: 'Pizzanı süsle', hint: 'Malzemeleri pizzanın üstüne sürükle veya dokunarak ekle. Bir parçayı kaldırmak için üzerine dokun.' },
  { id: 'firin', label: 'Fırın', title: 'Fırına hazır', hint: 'Pizzayı fırına ver ve pişmesini bekle.' },
]

export const DOUGH_INGREDIENTS: WorkshopIngredient[] = [
  { id: 'un', name: 'Un', image: 'un', unit: 'g', amount: 250, step: 50 },
  { id: 'su', name: 'Ilık su', image: 'su', unit: 'ml', amount: 160, step: 20 },
  { id: 'maya', name: 'Kuru maya', image: 'maya', unit: 'çay kaşığı', amount: 1, step: 0.5 },
  { id: 'tuz', name: 'Tuz', image: 'tuz', unit: 'çay kaşığı', amount: 1, step: 0.5 },
  { id: 'zeytinyagi', name: 'Zeytinyağı', image: 'zeytinyagi', unit: 'yemek kaşığı', amount: 1, step: 1 },
]
export const REQUIRED_DOUGH = ['un', 'su', 'maya']

export const SAUCE_INGREDIENTS: WorkshopIngredient[] = [
  { id: 'domates', name: 'Domates', image: 'domates', unit: 'adet', amount: 2, step: 1 },
  { id: 'sarimsak', name: 'Sarımsak', image: 'sarimsak', unit: 'diş', amount: 1, step: 1 },
  { id: 'kekik', name: 'Kekik', image: 'kekik', unit: 'çay kaşığı', amount: 1, step: 0.5 },
  { id: 'zeytinyagi', name: 'Zeytinyağı', image: 'zeytinyagi', unit: 'yemek kaşığı', amount: 1, step: 1 },
  { id: 'tuz', name: 'Tuz', image: 'tuz', unit: 'tutam', amount: 1, step: 1 },
]
export const REQUIRED_SAUCE = ['domates']

export const TOPPINGS: ToppingDefinition[] = [
  { id: 'mozzarella', name: 'Mozzarella', image: 'mozzarella', unit: 'parça', size: 0.16, melts: true },
  { id: 'kasar', name: 'Kaşar', image: 'kasar', unit: 'tutam', size: 0.17, melts: true },
  { id: 'sucuk', name: 'Sucuk', image: 'sucuk', unit: 'dilim', size: 0.11 },
  { id: 'mantar', name: 'Mantar', image: 'mantar', unit: 'dilim', size: 0.12 },
  { id: 'biber', name: 'Yeşil biber', image: 'biber', unit: 'halka', size: 0.09 },
  { id: 'zeytin', name: 'Siyah zeytin', image: 'zeytin', unit: 'halka', size: 0.075 },
  { id: 'domates-dilim', name: 'Domates', image: 'domates-dilim', unit: 'dilim', size: 0.13 },
  { id: 'misir', name: 'Mısır', image: 'misir', unit: 'tutam', size: 0.09 },
  { id: 'feslegen', name: 'Fesleğen', image: 'feslegen', unit: 'yaprak', size: 0.11 },
]

export const MAX_TOPPINGS = 60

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
