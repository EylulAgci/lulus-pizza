/** Atölyenin adımları, sırasıyla. */
export type PizzaStep = 'hamur' | 'sos' | 'acma' | 'malzeme' | 'firin'

/** Hamur ve sos adımlarında kaba/tencereye eklenen malzeme tanımı. */
export interface WorkshopIngredient {
  id: string
  name: string
  /** `public/images/atolye` altındaki görsel adı (uzantısız). */
  image: string
  unit: string
  /** İlk eklendiğinde yazılan miktar. */
  amount: number
  /** Not kağıdındaki artı/eksi düğmelerinin artış miktarı. */
  step: number
}

/** Pizzanın üstüne konan malzeme tanımı. */
export interface ToppingDefinition {
  id: string
  name: string
  image: string
  /** Not kağıdında parça sayısının yanında yazan birim (dilim, adet, tutam...). */
  unit: string
  /** Parçanın pizza çapına oranı (0-1). */
  size: number
  /** Pişince eriyen malzemeler (peynir) biraz büyür ve yumuşar. */
  melts?: boolean
}

/** Pizzanın üstüne bırakılmış tek bir parça. Konumlar pizzaya göre 0-1 arasıdır. */
export interface PlacedTopping {
  id: string
  toppingId: string
  x: number
  y: number
  rotation: number
}

/** Atölyede hazırlanan pizzanın görünümü; tarifle birlikte saklanır. */
export interface PizzaBuild {
  toppings: PlacedTopping[]
}

/** Not kağıdındaki bir satır: hangi malzemeden ne kadar eklendiği. */
export interface AddedIngredient {
  ingredientId: string
  amount: number
}
