import type { PizzaBuild } from './workshop'

/** Tarifin hangi yemek türüne ait olduğu. */
export type RecipeCategory =
  | 'pizza'
  | 'hamburger'
  | 'makarna'
  | 'salata'
  | 'corba'
  | 'tatli'
  | 'diger'

export type Difficulty = 'kolay' | 'orta' | 'zor'

/** Tarifte kullanılan tek bir malzeme. */
export interface Ingredient {
  id: string
  name: string
  /** Miktar boş bırakılabilir (ör. "tuz, göz kararı"). */
  amount: number | null
  unit: string
  /** Malzemenin ait olduğu bölüm, ör. "Hamur", "Sos". Boşsa genel listede görünür. */
  group: string
}

/** Yapılışın tek bir adımı. */
export interface RecipeStep {
  id: string
  text: string
  /** Adımın yaklaşık süresi (dakika). Boş bırakılabilir. */
  minutes: number | null
}

export interface Recipe {
  id: string
  title: string
  category: RecipeCategory
  description: string
  servings: number
  /** Toplam hazırlama ve pişirme süresi (dakika). */
  totalMinutes: number
  difficulty: Difficulty
  ingredients: Ingredient[]
  steps: RecipeStep[]
  /** Görsel adresi. Boşsa kategori renginde hazır bir kapak gösterilir. */
  imageUrl: string
  /** Tarif pizza atölyesinde hazırlandıysa pizzanın görünümü. Varsa kapak olarak bu pizza çizilir. */
  pizza?: PizzaBuild
  createdAt: string
  updatedAt: string
}

/** Yeni tarif eklerken ve düzenlerken formdan gelen veri. */
export type RecipeInput = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>
