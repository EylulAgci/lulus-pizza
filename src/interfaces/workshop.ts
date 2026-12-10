/** Atölyenin adımları, sırasıyla. Hamur açma, malzeme adımının başında kendiliğinden yapılır. */
export type PizzaStep = 'hamur' | 'sos' | 'malzeme' | 'firin'

/** Hamur ve sos adımlarında miksere/tencereye eklenen malzeme tanımı. */
export interface WorkshopIngredient {
  id: string
  name: string
  /** `public/images/atolye` altındaki görsel adı (uzantısız). */
  image: string
  /** Seçilebilen birimler; ilki varsayılandır. */
  units: string[]
  /** Pencere ilk açıldığında yazan miktar (varsayılan birimle). */
  amount: number
}

/** Pizzanın üstüne serilen malzeme tanımı. */
export interface ToppingDefinition {
  id: string
  name: string
  image: string
  /** Not kağıdında parça sayısının yanında yazan birim (dilim, adet, tutam...). */
  unit: string
  /** Bir parçanın pizza çapına oranı (0-1). */
  size: number
  /** Bir kez serpildiğinde pizzaya kaç parça düşer. */
  count: number
  /** Pişince eriyen malzemeler (peynir) biraz büyür ve yumuşar. */
  melts?: boolean
}

/** Pizzanın üstündeki tek bir parça. Konumlar pizzaya göre 0-1 arasıdır. */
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

/** Not kağıdındaki bir satır: hangi malzemeden hangi birimle ne kadar eklendiği. */
export interface AddedIngredient {
  ingredientId: string
  amount: number
  unit: string
}
