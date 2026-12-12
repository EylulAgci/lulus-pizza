/** Sipariş oluşturmanın adımları, sırasıyla. */
export type PizzaStep = 'hamur' | 'sos' | 'malzeme' | 'baharat' | 'firin' | 'teslimat'

/** Pizzanın üstüne serilen malzeme tanımı. */
export interface ToppingDefinition {
  id: string
  name: string
  image: string
  /** Fişte parça sayısının yanında yazan birim (dilim, adet, tutam...). */
  unit: string
  /** Bütün pizzaya serpilmiş hali; pizza görseliyle aynı boyutta bir katman. */
  layer: string
  /** Bir kez serpildiğinde pizzaya kaç parça düşer (fişte yazar). */
  count: number
  /** Malzemenin fiyatı (TL). */
  price: number
  /** Pişince eriyen malzemeler (peynir) biraz büyür ve yumuşar. */
  melts?: boolean
}

/** Pizzaya serpilmiş bir malzeme ve kaç parça olduğu. */
export interface PlacedTopping {
  toppingId: string
  count: number
}

/** Pizzanın üstündeki malzemeler; pizza görseli bunlardan çizilir. */
export interface PizzaBuild {
  /** Serpilme sırasıyla malzemeler. */
  toppings: PlacedTopping[]
  /** Üstüne serpilen baharatlar. */
  spices?: string[]
}

/** Fırın ayarı: kaç derecede kaç dakika. */
export interface BakeSetting {
  temperature: number
  minutes: number
}
