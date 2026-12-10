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
  /**
   * Kaba nasıl girdiği: `pour` akarak (un, su, yağ), `sprinkle` serpilerek (tuz, maya, kekik),
   * `drop` bütün halde düşerek (domates, sarımsak). `color` akan/serpilen şeyin rengidir.
   */
  pour: { kind: 'pour' | 'sprinkle' | 'drop'; color: string }
}

/** Pizzanın üstüne serilen malzeme tanımı. */
export interface ToppingDefinition {
  id: string
  name: string
  image: string
  /** Not kağıdında parça sayısının yanında yazan birim (dilim, adet, tutam...). */
  unit: string
  /** Bütün pizzaya serpilmiş hali; pizza görseliyle aynı boyutta bir katman. */
  layer: string
  /** Bir kez serpildiğinde pizzaya kaç parça düşer (not kağıdında yazar). */
  count: number
  /** Pişince eriyen malzemeler (peynir) biraz büyür ve yumuşar. */
  melts?: boolean
}

/** Pizzaya serpilmiş bir malzeme ve kaç parça olduğu. */
export interface PlacedTopping {
  toppingId: string
  count: number
}

/** Atölyede hazırlanan pizzanın görünümü; tarifle birlikte saklanır. */
export interface PizzaBuild {
  /** Serpilme sırasıyla malzemeler. */
  toppings: PlacedTopping[]
}

/** Fırın ayarı: kaç derecede kaç dakika. */
export interface BakeSetting {
  temperature: number
  minutes: number
}

/** Not kağıdındaki bir satır: hangi malzemeden hangi birimle ne kadar eklendiği. */
export interface AddedIngredient {
  ingredientId: string
  amount: number
  unit: string
}
