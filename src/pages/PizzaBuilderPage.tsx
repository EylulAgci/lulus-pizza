import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import OrderForm from '../components/OrderForm'
import ChoicePanel from '../components/workshop/ChoicePanel'
import IngredientTray from '../components/workshop/IngredientTray'
import { OvenHeat, type OvenMouth } from '../components/workshop/OvenFire'
import OrderReceipt from '../components/workshop/OrderReceipt'
import PizzaPreview from '../components/workshop/PizzaPreview'
import {
  CRUSTS,
  DEFAULT_BAKE,
  doneness,
  describePizza,
  findPreset,
  findSauce,
  findSize,
  formatPrice,
  lineTotal,
  normalizeToppings,
  findSpice,
  findTopping,
  PIZZA_STEPS,
  pizzaPrice,
  pizzaSummary,
  presetToppings,
  SAUCES,
  SIZES,
  SPICES,
  TOPPINGS,
  workshopImage,
} from '../data/pizzaWorkshop'
import type { CrustType, OrderInput, PizzaSize, SauceType } from '../interfaces/order'
import type { PlacedTopping } from '../interfaces/workshop'
import { getBasket, getCustomerDraft, saveBasket, saveCustomerDraft, useBasket, type BasketItem } from '../services/basketStorage'
import { createGroupOrder } from '../services/orderStorage'

type Point = { x: number; y: number } | null
/** Fırın adımının aşamaları: ayar, küreğe alıp fırına koyma, pişme, küreğe alıp çıkarma, bitti. */
type OvenPhase = 'setup' | 'loading' | 'baking' | 'unloading' | 'leaving' | 'done'

const ROLL_MS = 1000
const SAUCE_POUR_MS = 1500
const PEEL_IN_MS = 800
const PEEL_OUT_MS = 900
const BAKE_MS = 2000
const LOAD_MS = 800
const UNLOAD_MS = 800
/** Fırından çıkan pizza küreğiyle birlikte aşağı kayıp sahneden çıkar. */
const OVEN_LEAVE_MS = 900
/** Teslimat: pizzanın kutuya girişi, küreğin çekilişi, kapağın kapanışı, notun kutuya uçuşu ve kutunun ayrılışı. */
const BOX_IN_MS = 1300
const PEEL_RETRACT_MS = 800
const LID_MS = 900
const NOTE_FLY_MS = 900
const BOX_LEAVE_MS = 1300
type BoxPhase = 'boxing' | 'closing' | 'ready' | 'sticking' | 'stuck' | 'leaving' | 'done'
/** Kapak, kutunun üst kenarından menteşelidir (görselde kutu %5 boşlukla başlar). */
const LID_HINGE = '50% 5%'

/** Fırın sahnesinin oranı (genişlik / yükseklik); konumlar bu kutuya göre % olarak verilir. */
const SCENE_RATIO = 1.6
/**
 * Yukarıdan çekilmiş fırın fotoğrafı (1199x1312) sahnenin üst ortasına yerleşir: genişliği sahnenin %56'sı, üst kısmı
 * sahnenin dışında kalır. Fotoğrafta ağzın iç boşluğu yatayda %35-%64, dikeyde %77-%88 arasındadır.
 */
const PHOTO_RATIO = 1199 / 1312
const PHOTO = { left: 17, width: 66, top: -56 }
const PHOTO_HEIGHT = (PHOTO.width * SCENE_RATIO) / PHOTO_RATIO
const photoX = (x: number) => PHOTO.left + (x / 100) * PHOTO.width
const photoY = (y: number) => PHOTO.top + (y / 100) * PHOTO_HEIGHT
/** Fotoğrafta kemerin iç tepesi; bunun üstü kubbedir ve fırına giren pizzayı örter. */
const PHOTO_ARCH_TOP = 77
const OVEN_MOUTH: OvenMouth = { x: photoX(49.4), top: photoY(PHOTO_ARCH_TOP), bottom: photoY(87.7), width: photoX(63.8) - photoX(35) }
/** Fotoğraf kenarlarından taş zemine yumuşakça kaybolur. */
const PHOTO_MASK = 'linear-gradient(to right, transparent, black 7%, black 93%, transparent), linear-gradient(to bottom, black 93%, transparent)'
/**
 * Ayar yapılırken fırın biraz geride (yukarıda) durur, gövdesinin az kısmı görünür. Pizza fırına verilince fırın
 * yumuşakça öne gelir ve ağzıyla birlikte tamamı görünür. Kayma, sahne yüksekliğinin %12'sidir.
 */
const OVEN_BACK_SHIFT = 12
const ovenBackStyle = (back: boolean): CSSProperties => ({
  transform: back ? `translateY(-${(OVEN_BACK_SHIFT / PHOTO_HEIGHT) * 100}%)` : 'none',
  transition: 'transform 700ms ease-in-out',
})
const photoStyle: CSSProperties = {
  left: `${PHOTO.left}%`,
  top: `${PHOTO.top}%`,
  width: `${PHOTO.width}%`,
  aspectRatio: String(PHOTO_RATIO),
  maskImage: PHOTO_MASK,
  WebkitMaskImage: PHOTO_MASK,
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
}
/**
 * Zemin: fotoğraftaki taşlarla aynı, kenarları birbirine eklenebilen bir doku. Karolar fotoğraftakilerle aynı boyda
 * görünsün diye bir doku parçası sahne genişliğinin %36'sını kaplar; kenarlara doğru hafifçe kararır.
 */
const FLOOR_TILE = 42
const FLOOR = `radial-gradient(ellipse at 50% 35%, transparent 45%, rgba(20,14,10,0.45) 100%), url(${workshopImage('zemin-tas')}) repeat`
/** Pizza önde, küreğin üstünde durur: genişliği ve merkezinin yüksekliği (sahneye göre %). */
const FORE_WIDTH = 22
const PEEL_FADE = 'linear-gradient(to bottom, black 62%, transparent 80%)'
const FORE_CENTER_Y = 63
/** Fırının içinde pizzanın vardığı yer: ağızdan geçip tamamen kubbenin altına girer. */
const INSIDE_WIDTH = OVEN_MOUTH.width * 0.8
const INSIDE_CENTER_Y = OVEN_MOUTH.top - (INSIDE_WIDTH * SCENE_RATIO) / 2 - 1
const INSIDE_SCALE = INSIDE_WIDTH / FORE_WIDTH
/** Dikey yol, pizza kutusunun genişliğine göre % (translateY kutunun kendi boyutuna göre çalışır). */
const INSIDE_SHIFT = ((INSIDE_CENTER_Y - FORE_CENTER_Y) / SCENE_RATIO / FORE_WIDTH) * 100
const OVEN_POSES = {
  '--fore': 'translateY(0) scale(1)',
  '--mouth': `translateY(${INSIDE_SHIFT}%) scale(${INSIDE_SCALE})`,
} as CSSProperties
/** Malzemelerin bırakılabileceği daire (pizza çapına oranla yarıçap). */
const PIZZA_RADIUS = 0.45

const primaryButton =
  'rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:bg-tomato/40'
const secondaryButton = 'rounded-full border border-line bg-paper px-5 py-3 font-semibold transition hover:border-ink disabled:opacity-40'

/** Sürüklerken görünen şekil: eldivenli bir el, parmaklarının arasında bir tutam malzeme. */
function HandGhost({ image }: { image: string }) {
  // El görselinde parmak uçları tuvalin yaklaşık %25 sağında ve %42 aşağısında; imleç tam oraya denk gelir.
  const size = 224
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <img src={workshopImage(image)} alt="" className="absolute top-1/2 left-1/2 w-16 -translate-x-1/2 -translate-y-1/2 drop-shadow-lg" />
      <img
        src={workshopImage('el')}
        alt=""
        className="absolute max-w-none drop-shadow-2xl"
        style={{ width: size, height: size, left: size / 2 - 0.25 * size, top: size / 2 - 0.42 * size }}
      />
    </div>
  )
}

/**
 * Pizza küreği: yuvarlak ağzı pizzanın tam altına gelecek şekilde çizilir.
 * Görselde ağzın çapı genişliğin %62'si, merkezi yukarıdan %34'te; pizza kutusu da kareyi doldurur.
 */
function Peel({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <img
      src={workshopImage('kurek-metal')}
      alt=""
      draggable={false}
      className={`pointer-events-none absolute max-w-none select-none drop-shadow-xl ${className}`}
      style={{ width: '152%', left: '-26%', top: '-2%', ...style }}
    />
  )
}

export default function PizzaBuilderPage() {
  const navigate = useNavigate()

  // Ana sayfadan hazır bir pizzayla (?hazir=margarita) veya bir boyla (?boy=buyuk) gelinirse seçimler onunla başlar.
  // Sepetteki bir pizza düzenlenirken (?duzenle=0) o pizzanın seçimleriyle, malzeme adımından açılır.
  const [params] = useSearchParams()
  const [preset] = useState(() => findPreset(params.get('hazir')))
  /** Düzenlenen sepet satırı; düzenleme bitince pizza sepetteki yerine geri konur. */
  const [editIndex, setEditIndex] = useState<number | null>(() => {
    const index = Number(params.get('duzenle'))
    return params.has('duzenle') && getBasket()[index] ? index : null
  })
  const [editing] = useState(() => (editIndex !== null ? getBasket()[editIndex] : undefined))
  const [stepIndex, setStepIndex] = useState(editing ? 2 : 0)
  const [message, setMessage] = useState('Hamur merdaneyle açılıyor...')
  const [size, setSize] = useState<PizzaSize>(() => editing?.pizza.size ?? preset?.size ?? SIZES.find((item) => item.id === params.get('boy'))?.id ?? 'orta')
  const [crust, setCrust] = useState<CrustType>(editing?.pizza.crust ?? preset?.crust ?? 'klasik')
  /** Hamur sayfa açılınca merdaneyle açılır. */
  const [rolled, setRolled] = useState(Boolean(editing))
  const [rolling, setRolling] = useState(!editing)

  /** Sos, sos adımında seçilene kadar boştur. */
  const [sauce, setSauce] = useState<SauceType | null>(editing?.pizza.sauce ?? preset?.sauce ?? null)
  const [pouringSauce, setPouringSauce] = useState(false)

  const [toppings, setToppings] = useState<PlacedTopping[]>(() => editing?.pizza.toppings ?? (preset ? presetToppings(preset) : []))
  const [spreadFrom, setSpreadFrom] = useState<{ toppingId: string; x: number; y: number } | null>(null)
  /** Malzemeler bitince kürek pizzanın altına girer (`in`) ve pizzayla birlikte aşağı kayar (`out`). */
  const [peel, setPeel] = useState<'none' | 'in' | 'out'>('none')

  const [spices, setSpices] = useState<string[]>(editing?.pizza.spices ?? [])
  // Pişirme ayarı sabittir: pizza her zaman taş fırında ideal sürede pişer.
  const bake = DEFAULT_BAKE
  const [ovenPhase, setOvenPhase] = useState<OvenPhase>('setup')
  const [bakeProgress, setBakeProgress] = useState(0)
  const [quantity, setQuantity] = useState(editing?.quantity ?? 1)
  const [boxPhase, setBoxPhase] = useState<BoxPhase>('boxing')
  /** Aynı siparişe eklenecek, daha önce tasarlanan farklı pizzalar (ana sayfadan doğrudan eklenenler dahil). */
  const [basket, setBasket] = useBasket()
  /** Düzenlenen pizza oluşturucudadır; sepet listesinde ve toplamda ayrıca sayılmaz. */
  const others = editIndex === null ? basket : basket.filter((_, index) => index !== editIndex)
  const basketTotal = others.reduce((sum, item) => sum + lineTotal(pizzaPrice(item.pizza), item.quantity), 0)
  const [orderId, setOrderId] = useState<string | null>(null)
  /** Kutunun kapağına yapışan küçük not: alıcının adı ve adresi. */
  const [label, setLabel] = useState<{ name: string; address: string } | null>(null)
  /** Not kağıdının kutuya uçarken aldığı konum. */
  const [noteFly, setNoteFly] = useState<CSSProperties | null>(null)
  const noteRef = useRef<HTMLDivElement>(null)
  const lidRef = useRef<HTMLDivElement>(null)

  const pizzaRef = useRef<HTMLDivElement>(null)
  const ovenRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const step = PIZZA_STEPS[stepIndex]
  const ovenBusy = ovenPhase === 'loading' || ovenPhase === 'baking' || ovenPhase === 'unloading' || ovenPhase === 'leaving'
  const boxBusy = step.id === 'teslimat' && boxPhase !== 'ready' && boxPhase !== 'done'
  const busy = rolling || pouringSauce || peel !== 'none' || ovenBusy || boxBusy
  const result = doneness(bake)

  const pizzaScale = findSize(size).scale
  const sauceType = sauce ?? 'yok'

  // Sayfadan çıkılırsa bekleyen animasyon zamanlayıcıları temizlenir.
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  // ---- Hamur: sayfa açılınca merdaneyle açılır ----

  function roll() {
    setRolling(true)
    setMessage('Hamur merdaneyle açılıyor...')
    later(() => {
      setRolling(false)
      setRolled(true)
      setMessage('')
    }, ROLL_MS)
  }

  // İlk açılışta hamur kendiliğinden açılır (düzenlenen pizzanın hamuru zaten açıktır).
  useEffect(() => {
    if (editing) return
    const id = window.setTimeout(() => {
      setRolling(false)
      setRolled(true)
      setMessage('')
    }, ROLL_MS)
    return () => window.clearTimeout(id)
  }, [editing])

  // ---- Sos: seçilen sos tencereden hamura dökülür ----

  function chooseSauce(id: SauceType) {
    if (id === sauce) return
    setSauce(id)
    setPouringSauce(true)
    setMessage(`${SAUCES.find((item) => item.id === id)?.name} hamura dökülüyor...`)
    later(() => {
      setPouringSauce(false)
      setMessage('')
    }, SAUCE_POUR_MS)
  }

  // ---- Malzemeler: her malzeme bütün pizzaya tek bir katman olarak serpilir ----

  function addTopping(toppingId: string, point: Point) {
    const topping = findTopping(toppingId)
    if (!topping) return
    const exists = toppings.some((item) => item.toppingId === toppingId)
    let origin = { x: 0.5, y: 0.5 }
    if (point) {
      const rect = pizzaRef.current?.getBoundingClientRect()
      if (!rect) return
      origin = { x: (point.x - rect.left) / rect.width, y: (point.y - rect.top) / rect.height }
      if (Math.hypot(origin.x - 0.5, origin.y - 0.5) > PIZZA_RADIUS) {
        setMessage(`${topping.name} pizzanın dışına düştü. Elini pizzanın üstüne getirip bırak.`)
        return
      }
      if (exists) {
        setMessage(`Pizzada zaten ${topping.name.toLocaleLowerCase('tr')} var.`)
        return
      }
    } else if (exists) {
      // Dokunuşla açılıp kapanır: ikinci dokunuş malzemeyi kaldırır.
      setToppings((list) => list.filter((item) => item.toppingId !== toppingId))
      setMessage(`${topping.name} kaldırıldı.`)
      return
    }
    setSpreadFrom({ toppingId, ...origin })
    setToppings((list) => [...list, { toppingId, count: topping.count }])
    setMessage(`${topping.name} pizzaya serpildi.`)
  }

  // ---- Baharat: her baharat pizzanın üstüne ince bir serpinti olarak düşer ----

  function addSpice(spiceId: string, point: Point) {
    const spice = findSpice(spiceId)
    if (!spice) return
    const exists = spices.includes(spiceId)
    if (point) {
      const rect = pizzaRef.current?.getBoundingClientRect()
      if (!rect) return
      const origin = { x: (point.x - rect.left) / rect.width, y: (point.y - rect.top) / rect.height }
      if (Math.hypot(origin.x - 0.5, origin.y - 0.5) > PIZZA_RADIUS) {
        setMessage(`${spice.name} pizzanın dışına düştü. Elini pizzanın üstüne getirip bırak.`)
        return
      }
      if (exists) {
        setMessage(`Pizzada zaten ${spice.name.toLocaleLowerCase('tr')} var.`)
        return
      }
    } else if (exists) {
      setSpices((list) => list.filter((id) => id !== spiceId))
      setMessage(`${spice.name} kaldırıldı.`)
      return
    }
    setSpices((list) => [...list, spiceId])
    setMessage(`${spice.name} serpildi.`)
  }

  /** Kürek pizzanın altına girer, pizzayla birlikte aşağı kayar ve fırın adımına geçilir. */
  function carryToOven() {
    setMessage('Pizza küreğe alınıyor...')
    setPeel('in')
    later(() => setPeel('out'), PEEL_IN_MS + 250)
    later(() => {
      setPeel('none')
      goTo(PIZZA_STEPS.findIndex((item) => item.id === 'firin'))
    }, PEEL_IN_MS + 250 + PEEL_OUT_MS)
  }

  // ---- Fırın ----

  function startBaking() {
    // Telefonda ayarlar sahnenin altında kalır; pizzanın fırına girişi görünsün diye sahneye kaydırılır.
    ovenRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setOvenPhase('loading')
    setMessage('Pizza küreğe alındı, fırına giriyor...')
    later(() => {
      setOvenPhase('baking')
      setMessage('Pizza taş fırında pişiyor...')
      const ticks = 30
      for (let tick = 1; tick <= ticks; tick++) later(() => setBakeProgress(tick / ticks), (BAKE_MS / ticks) * tick)
    }, LOAD_MS)
    later(() => {
      setOvenPhase('unloading')
      setMessage('Kürekle fırından çıkarılıyor...')
    }, LOAD_MS + BAKE_MS)
    later(() => {
      setOvenPhase('leaving')
      setMessage('')
    }, LOAD_MS + BAKE_MS + UNLOAD_MS + 200)
    later(() => {
      setOvenPhase('done')
      goTo(PIZZA_STEPS.length - 1)
      startBoxing()
    }, LOAD_MS + BAKE_MS + UNLOAD_MS + 200 + OVEN_LEAVE_MS)
  }

  // ---- Teslimat: pizza kutuya konur, kapak kapanır, adres notu yazılınca kutuya yapışır ve kutu yola çıkar ----

  function startBoxing() {
    setBoxPhase('boxing')
    setMessage('Pizzan kürekle kutuya konuluyor...')
    later(() => setBoxPhase('closing'), BOX_IN_MS + PEEL_RETRACT_MS)
    later(() => {
      setBoxPhase('ready')
      setMessage('Kutu hazır. Adresini nota yaz ve onayla.')
    }, BOX_IN_MS + PEEL_RETRACT_MS + LID_MS)
  }

  /** Bu pizza sepette bekler; oluşturucu baştan açılır ve farklı bir pizza tasarlanır. Adres en sonda bir kez yazılır. */
  const currentItem = (): BasketItem => ({ pizza: { size, crust, sauce: sauceType, toppings, spices, bake }, quantity })

  /** Şu anki pizzayı sepete koyar; düzenlenen bir pizzaysa sepetteki yerine geri konur. */
  const withCurrent = (list: BasketItem[]) => (editIndex === null ? [...list, currentItem()] : list.map((item, index) => (index === editIndex ? currentItem() : item)))

  // Sipariş verilmeden sayfadan çıkılırsa (başka sayfaya geçmek ya da sekmeyi kapatmak) tasarlanan pizza kaybolmaz,
  // sepete kaydedilir. Malzeme adımına gelinmiş ve en az bir malzeme serpilmiş olmalıdır; düzenlenen pizza yerine geri konur.
  const leaveSave = useRef<() => void>(() => {})
  // Her çizimden sonra en güncel seçimlerle yenilenir.
  useEffect(() => {
    leaveSave.current = () => {
      if (orderId || stepIndex < PIZZA_STEPS.findIndex((item) => item.id === 'malzeme') || sauce === null || toppings.length === 0) return
      saveBasket(withCurrent(getBasket()))
    }
  })
  useEffect(() => {
    const save = () => leaveSave.current()
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [])

  function addAnotherPizza() {
    setBasket(withCurrent(basket))
    restart()
  }

  /** Düzenleme bitti: pizza sepetteki yerine konur ve sepete gidilir. */
  function saveEdit() {
    setBasket(withCurrent(basket))
    navigate('/sepet')
  }

  /** Sepetteki bir pizzayı oluşturucuya alır; sıfırdan başlamaz, seçimleriyle malzeme adımında açılır. */
  function editBasketItem(index: number) {
    const item = basket[index]
    if (!item || busy) return
    const finished = step.id === 'teslimat' && boxPhase === 'ready'
    if (editIndex !== null || finished) setBasket(withCurrent(basket))
    else if (toppings.length > 0 && !window.confirm('Şu an hazırladığın pizza silinecek. Sepetteki pizzayı düzenlemek istiyor musun?')) return
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    setSize(item.pizza.size)
    setCrust(item.pizza.crust)
    setSauce(item.pizza.sauce)
    setToppings(item.pizza.toppings)
    setSpices(item.pizza.spices ?? [])
    setQuantity(item.quantity)
    setSpreadFrom(null)
    setRolling(false)
    setRolled(true)
    setPouringSauce(false)
    setPeel('none')
    setOvenPhase('setup')
    setBakeProgress(0)
    setBoxPhase('boxing')
    setNoteFly(null)
    setEditIndex(index)
    goTo(PIZZA_STEPS.findIndex((stepItem) => stepItem.id === 'malzeme'))
  }

  function placeOrder(input: OrderInput) {
    // Sepetteki pizzalar ve kutudaki pizza tek bir sipariş olarak, aynı adrese kaydedilir.
    const orders = createGroupOrder([...others, { pizza: currentItem().pizza, quantity: input.quantity }], input.customer)
    setBasket([])
    setEditIndex(null)
    setOrderId(orders[0].id)
    setLabel({ name: input.customer.name, address: input.customer.address })
    setMessage('')
    // Not kağıdı küçülerek kutunun kapağına uçar.
    const from = noteRef.current?.getBoundingClientRect()
    const to = lidRef.current?.getBoundingClientRect()
    if (from && to) {
      // Not, kapaktaki baskının boş kalan sağ alt kısmına yapışır.
      const dx = to.left + to.width * 0.63 - (from.left + from.width / 2)
      const dy = to.top + to.height * 0.7 - (from.top + from.height / 2)
      const scale = (to.width * 0.34) / from.width
      setNoteFly({ transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(-7deg)`, transition: `transform ${NOTE_FLY_MS}ms cubic-bezier(0.5, 0, 0.3, 1), opacity 200ms ${NOTE_FLY_MS - 150}ms`, opacity: 0, zIndex: 50 })
    }
    setBoxPhase('sticking')
    later(() => setBoxPhase('stuck'), NOTE_FLY_MS - 100)
    later(() => setBoxPhase('leaving'), NOTE_FLY_MS + 600)
    later(() => setBoxPhase('done'), NOTE_FLY_MS + 600 + BOX_LEAVE_MS)
  }

  function restart() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    setStepIndex(0)
    setSize('orta')
    setCrust('klasik')
    setSauce(null)
    setPouringSauce(false)
    setToppings([])
    setSpreadFrom(null)
    setSpices([])
    setBoxPhase('boxing')
    setOrderId(null)
    setEditIndex(null)
    setLabel(null)
    setNoteFly(null)
    setPeel('none')
    setOvenPhase('setup')
    setBakeProgress(0)
    setQuantity(1)
    setRolled(false)
    roll()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ---- Adım geçişleri ----

  function goTo(index: number) {
    setStepIndex(index)
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function next() {
    if (step.id === 'baharat') return carryToOven()
    goTo(stepIndex + 1)
  }

  const nextLabel =
    step.id === 'hamur' ? 'Sosa geç →' : step.id === 'sos' ? 'Malzemelere geç →' : step.id === 'malzeme' ? 'Baharata geç →' : step.id === 'baharat' ? 'Fırına götür →' : 'Sonraki adım →'
  const canContinue = [rolled, sauce !== null, toppings.length > 0, true, false, false][stepIndex]
  const continueHint = ['Hamur açılıyor...', 'Önce bir sos seç.', 'Devam etmek için en az bir malzeme serp.', '', '', ''][stepIndex]

  // ---- Görünüm ----

  let stage: ReactNode
  let tray: ReactNode = null
  let actions: ReactNode = null

  // Pizza yukarıdan görünür; seçilen boya göre büyüyüp küçülür.
  const sizedStyle: CSSProperties = { transform: `scale(${pizzaScale})`, transition: 'transform 500ms ease-out' }

  if (step.id === 'hamur' || step.id === 'sos') {
    const sauceVisible = sauce !== null && sauce !== 'yok'
    // Domates sosu tencereden, diğer soslar kendi renginde dolu bir kepçeden dökülür.
    stage = (
      <div className="relative mx-auto aspect-square w-full max-w-xl lg:max-w-[min(48rem,calc(100vh-19rem))]">
        <div className="absolute inset-0" style={sizedStyle}>
          <img
            src={workshopImage('hamur-foto')}
            alt={rolled ? `${findSize(size).name} boy açılmış pizza hamuru` : ''}
            draggable={false}
            className={`absolute inset-0 h-full w-full select-none object-contain transition-all duration-[1000ms] ease-out ${rolled || rolling ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
            // Kalın kenarlı hamurun kenarı kabarık ve daha koyu görünür.
            style={{ filter: crust === 'kalin' ? 'drop-shadow(0 0 0.6rem rgba(180,120,50,0.55))' : crust === 'ince' ? 'brightness(1.04)' : undefined }}
          />
          <img
            src={workshopImage('hamur-top')}
            alt=""
            draggable={false}
            className={`absolute inset-0 m-auto h-[45%] w-[45%] select-none object-contain transition-all duration-[1000ms] ease-out ${rolled || rolling ? 'scale-[2] opacity-0' : 'opacity-100'}`}
          />
          {step.id === 'sos' && (
            <PizzaPreview
              build={{ toppings: [] }}
              sauce={sauce ?? 'domates'}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ${sauceVisible ? 'opacity-100' : 'opacity-0'}`}
            />
          )}
        </div>
        {!rolled && (
          <img
            src={workshopImage('merdane')}
            alt=""
            draggable={false}
            className={`pointer-events-none absolute top-1/2 left-1/2 w-[95%] select-none drop-shadow-xl ${rolling ? 'animate-[roll_0.5s_ease-in-out_2]' : '-translate-x-1/2 -translate-y-[84%]'}`}
          />
        )}
        {pouringSauce && sauce && (
          <img
            src={workshopImage(sauce === 'domates' ? 'tencere-sos' : `kepce-${sauce}`)}
            alt=""
            className="pointer-events-none absolute -top-[8%] -right-[6%] w-[45%] origin-bottom-left animate-[pour_1.5s_ease-in-out] drop-shadow-xl"
          />
        )}
      </div>
    )
    tray =
      step.id === 'hamur' ? (
        <ChoicePanel
          title="Hamurun"
          disabled={rolling}
          groups={[
            { title: 'Boy', options: SIZES, value: size, onChange: (id) => setSize(id as PizzaSize), look: 'sizes' },
            { title: 'Hamur tipi', options: CRUSTS, value: crust, onChange: (id) => setCrust(id as CrustType), look: 'slices' },
          ]}
        />
      ) : (
        // Soslar da malzemeler gibi çelik kaplarda durur; kaba dokunmak ya da onu pizzaya sürüklemek sosu döker.
        <IngredientTray
          title="Soslar"
          items={SAUCES.map((item) => ({ id: item.id, name: item.name, image: `hazne-sos-${item.id}`, price: item.price || undefined }))}
          selected={sauce ? [sauce] : []}
          disabled={pouringSauce}
          pans
          container={(id) => `hazne-sos-${id}`}
          onAdd={(id) => chooseSauce(id as SauceType)}
        />
      )
  } else if (step.id === 'malzeme' || step.id === 'baharat') {
    stage = (
      <div className="relative mx-auto w-full max-w-xl lg:max-w-[min(48rem,calc(100vh-19rem))]">
        <div style={sizedStyle}>
          <div
            ref={pizzaRef}
            className="relative"
            style={peel === 'out' ? { animation: `slide-down ${PEEL_OUT_MS}ms ease-in forwards` } : undefined}
          >
            {peel !== 'none' && <Peel style={{ animation: peel === 'in' ? `peel-in ${PEEL_IN_MS}ms ease-out` : undefined }} />}
            <PizzaPreview build={{ toppings, spices }} sauce={sauceType} spreadFrom={spreadFrom} animateSpices={step.id === 'baharat'} className="relative" />
          </div>
        </div>
      </div>
    )
    tray =
      step.id === 'malzeme' ? (
        <IngredientTray
          title="Malzemeler"
          items={TOPPINGS}
          selected={toppings.map((item) => item.toppingId)}
          disabled={peel !== 'none'}
          ghost={(item) => <HandGhost image={item.image} />}
          pans
          onAdd={addTopping}
        />
      ) : (
        <IngredientTray
          title="Baharatlar"
          items={SPICES}
          selected={spices}
          disabled={peel !== 'none'}
          ghost={(item) => <HandGhost image={item.image} />}
          pans
          container={(id) => `baharat-${id}`}
          onAdd={addSpice}
        />
      )
    actions =
      peel === 'none' ? (
        <button
          type="button"
          className={secondaryButton}
          onClick={() => (step.id === 'malzeme' ? setToppings([]) : setSpices([]))}
          disabled={step.id === 'malzeme' ? toppings.length === 0 : spices.length === 0}
        >
          Hepsini kaldır
        </button>
      ) : null
  } else if (step.id === 'teslimat') {
    // Solda (telefonda üstte) adres notu, ortada pizza kutusu. Pizza kürekle kutuya girer, kapak kapanır;
    // not onaylanınca küçülüp kapağa yapışır, kutu yukarı doğru ekrandan çıkar ve sipariş mesajı belirir.
    const lidOpen = boxPhase === 'boxing'
    const noteReady = boxPhase === 'ready'
    tray = (
      <div className="space-y-5">
      <div
        ref={noteRef}
        className={`relative transition-opacity duration-500 ${boxPhase === 'boxing' || boxPhase === 'closing' ? 'pointer-events-none opacity-60' : ''} ${
          boxPhase === 'stuck' || boxPhase === 'leaving' || boxPhase === 'done' ? 'invisible' : ''
        }`}
        style={noteFly ?? undefined}
      >
        <OrderForm
          look="note"
          unitPrice={pizzaPrice({ size, crust, sauce: sauceType, toppings, spices })}
          submitLabel="Onayla"
          onSubmit={placeOrder}
          onQuantityChange={setQuantity}
          disabled={!noteReady}
          extraTotal={basketTotal}
          // Not her açıldığında son yazılan ad ve adresle dolar; yeni bir pizza tasarlanınca kaybolmaz.
          initial={(() => {
            const draft = getCustomerDraft()
            return draft ? { quantity, customer: draft } : undefined
          })()}
          onCustomerChange={saveCustomerDraft}
        />
      </div>
      </div>
    )
    // Farklı bir pizza daha: bu pizza sepette bekler, oluşturucu baştan açılır; adres hepsi için bir kez yazılır.
    actions =
      boxPhase === 'boxing' || boxPhase === 'closing' || noteReady ? (
        <button
          type="button"
          onClick={addAnotherPizza}
          disabled={!noteReady}
          className="rounded-full border-2 border-forest bg-saffron px-8 py-3.5 text-lg font-bold whitespace-nowrap text-forest shadow-lg transition hover:bg-saffron/85 disabled:opacity-50"
        >
          + Farklı bir pizza daha ekle
        </button>
      ) : null
    stage =
      boxPhase === 'done' ? (
        <div className="mx-auto flex min-h-[min(30rem,calc(100vh-20rem))] max-w-lg animate-[pop-in_0.6s_ease-out] flex-col items-center justify-center text-center">
          <p className="font-hero text-5xl font-black text-forest sm:text-6xl">Siparişiniz alındı</p>
          <p className="mt-2 font-script text-5xl font-bold text-tomato sm:text-6xl">Afiyet olsun!</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {/* Birden fazla pizza sipariş edildiyse hepsi birlikte listelenir. */}
            {orderId && (
              <button type="button" className={primaryButton} onClick={() => navigate(`/siparis/${orderId}`)}>
                Siparişimi gör
              </button>
            )}
            <button type="button" className={secondaryButton} onClick={restart}>
              Yeni pizza oluştur
            </button>
          </div>
        </div>
      ) : (
        // Kapak açıkken kutunun üstünde yukarı kalkık durur; yer kalsın diye kutu sahnenin alt kısmındadır.
        <div className="relative mx-auto w-full max-w-[min(46rem,calc(100vh-16rem))] pt-[12%]" style={{ perspective: '1600px' }}>
          <div
            className="relative aspect-square"
            style={{ animation: boxPhase === 'leaving' ? `box-leave ${BOX_LEAVE_MS}ms cubic-bezier(0.55, 0, 0.75, 0.4) forwards` : undefined, transformStyle: 'preserve-3d' }}
          >
            <img src={workshopImage('kutu-acik')} alt="Pizza kutusu" draggable={false} className="absolute inset-0 h-full w-full select-none drop-shadow-[0_18px_22px_rgba(43,33,28,0.35)]" />
            {/* Pişmiş pizza kutunun içinde; ilk anda kürekle aşağıdan gelir. */}
            <div className="absolute inset-[12%]" style={{ animation: boxPhase === 'boxing' ? `into-box ${BOX_IN_MS}ms ease-out both` : undefined }}>
              {boxPhase === 'boxing' && (
                <div className="absolute inset-0" style={{ animation: `peel-retract ${PEEL_RETRACT_MS}ms ease-in ${BOX_IN_MS}ms forwards` }}>
                  <Peel />
                </div>
              )}
              <PizzaPreview build={{ toppings, spices }} sauce={sauceType} baked doneness={result} className="relative" />
            </div>
            {/* Kapak: dışı kapalı kutunun üstü, içi açıkken görünen yüzü. Üst kenarından menteşeli döner. */}
            <div
              ref={lidRef}
              className="absolute inset-0"
              style={{ transformOrigin: LID_HINGE, transformStyle: 'preserve-3d', transform: `rotateX(${lidOpen ? 118 : 0}deg)`, transition: `transform ${LID_MS}ms ease-in-out` }}
            >
              <img src={workshopImage('kutu-kapali')} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none [backface-visibility:hidden]" />
              <img
                src={workshopImage('kutu-kapak-ic')}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full select-none [backface-visibility:hidden]"
                style={{ transform: 'rotateX(180deg)' }}
              />
              {label && (boxPhase === 'stuck' || boxPhase === 'leaving') && (
                <div className="absolute top-[62%] left-[63%] w-[34%] -translate-x-1/2 -rotate-[7deg] animate-[pop-in_0.35s_ease-out] bg-[#fdf7dc] px-3 pt-3 pb-2 text-center shadow-[0_3px_6px_rgba(0,0,0,0.3)] [backface-visibility:hidden]">
                  <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-12 -translate-x-1/2 rotate-2 bg-[#e2c792]/90" />
                  <p className="truncate font-script text-xl leading-none font-bold text-tomato">{label.name}</p>
                  <p className="mt-1 line-clamp-2 font-script text-base leading-tight text-ink">{label.address}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )
  } else {
    // Fırın yukarıdan görünür. Pizza önde küreğin üstünde durur; "Tamam" denince kürek pizzayı ağızdan kubbenin
    // altına sürer ve geri gelir. Pişince kürek pizzayı geri alır.
    const peelAnimation =
      ovenPhase === 'loading'
        ? `to-oven ${LOAD_MS}ms ease-in-out forwards`
        : ovenPhase === 'baking'
          ? 'peel-back 900ms ease-in-out forwards'
          : ovenPhase === 'unloading'
            ? `peel-fetch ${UNLOAD_MS}ms ease-in-out forwards`
            : ovenPhase === 'leaving'
              ? `drop-away ${OVEN_LEAVE_MS}ms ease-in forwards`
              : undefined
    const pizzaAnimation =
      ovenPhase === 'loading' ? `pizza-in ${LOAD_MS}ms ease-in-out forwards` : ovenPhase === 'unloading'
        ? `pizza-out ${UNLOAD_MS}ms ease-in-out forwards`
        : ovenPhase === 'leaving'
          ? `drop-away ${OVEN_LEAVE_MS}ms ease-in forwards`
          : undefined
    const foreBox: CSSProperties = {
      left: `${50 - FORE_WIDTH / 2}%`,
      top: `${FORE_CENTER_Y - (FORE_WIDTH * SCENE_RATIO) / 2}%`,
      width: `${FORE_WIDTH}%`,
    }
    stage = (
      <div className="pointer-events-none absolute inset-0" style={OVEN_POSES}>
        <div className="absolute" style={{ ...foreBox, animation: peelAnimation, transform: peelAnimation ? undefined : 'var(--fore)' }}>
          {/* Küreğin sapı aşağıda yavaşça kaybolur; alttaki adımların üstüne binmez. */}
          <Peel style={{ maskImage: PEEL_FADE, WebkitMaskImage: PEEL_FADE }} />
        </div>
        <div
          className="absolute"
          style={{ ...foreBox, animation: pizzaAnimation, transform: pizzaAnimation ? undefined : 'var(--fore)', opacity: ovenPhase === 'baking' ? 0 : undefined }}
        >
          <PizzaPreview build={{ toppings, spices }} sauce={sauceType} />
          {/* Pişme ilerledikçe pişmiş hali yavaş yavaş belirir; fırından çıkarken pişmiş haliyle görünür. */}
          <div className="absolute inset-0" style={{ opacity: ovenPhase === 'unloading' || ovenPhase === 'leaving' ? 1 : bakeProgress }}>
            <PizzaPreview build={{ toppings, spices }} sauce={sauceType} baked doneness={result} />
          </div>
        </div>
        {/* Kubbe: fotoğrafın ağzın üstünde kalan kısmı. Pizza ağızdan girince bunun altında kalır, dışarıdan görünmez. */}
        <img
          src={workshopImage('firin-foto')}
          alt=""
          draggable={false}
          className="absolute select-none"
          style={{ ...photoStyle, ...ovenBackStyle(ovenPhase === 'setup'), clipPath: `inset(0 0 ${100 - PHOTO_ARCH_TOP}% 0)` }}
        />
        {ovenPhase === 'baking' && <OvenHeat mouth={OVEN_MOUTH} />}
      </div>
    )
  }

  // Fırın adımında ayar ve yazı yoktur; pizza "Fırına ver" düğmesiyle pişer.
  const ovenScene = step.id === 'firin'

  // Alt çubuktaki ana düğme: fırında pizzayı fırına verir, diğer adımlarda bir sonraki işe geçer.
  // Fırına ver ve "Farklı bir pizza daha ekle", daha belli olsun diye adım çubuğunun üstünde, ortada büyük durur.
  const featured = ovenScene ? (
    <button type="button" className={`${primaryButton} inline-flex items-center gap-2 whitespace-nowrap px-10 py-4 text-xl shadow-lg`} onClick={startBaking} disabled={ovenPhase !== 'setup'}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M7 6.5h.01M11 6.5h.01M8 14h8" />
      </svg>
      {ovenPhase === 'setup' ? 'Fırına ver' : 'Pişiyor...'}
    </button>
  ) : step.id === 'teslimat' ? (
    actions
  ) : null
  // Adımın ana düğmesi (Sosa geç, Malzemelere geç...) de çubuğun üstünde durur; ek düğme (Hepsini kaldır) onun altında, küçük.
  const primaryAction = ovenScene ? null : stepIndex < PIZZA_STEPS.length - 1 ? (
    <button type="button" className={`${primaryButton} whitespace-nowrap px-10 py-4 text-xl shadow-lg`} onClick={next} disabled={!canContinue || busy} title={canContinue ? undefined : continueHint}>
      {nextLabel}
    </button>
  ) : null

  // Daha önce geçilen bir adıma dönülebilir; fırın yeniden ayara hazırlanır, pizza tekrar pişirilir.
  // Sipariş verildikten sonra geri dönülmez; yeni pizza için baştan başlanır.
  const canJumpTo = (index: number) => !busy && !orderId && index < stepIndex
  function jumpTo(index: number) {
    if (!canJumpTo(index)) return
    setOvenPhase('setup')
    setBakeProgress(0)
    goTo(index)
  }

  // Alt kısım beyaz bir kutu değildir: başlık, adımlar ve düğme doğrudan sahnenin üstünde durur.
  // Koyu taş zeminli fırın sahnesinde yazılar açık renkli, açık renkli tezgahta koyu renklidir.
  const dark = ovenScene
  const steelCounter = stepIndex < PIZZA_STEPS.findIndex((item) => item.id === 'firin')
  const textTone = dark ? 'text-cream [text-shadow:0_2px_6px_rgba(0,0,0,0.75)]' : 'text-ink'
  const bottomBar = (
    <div className={`flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8 ${textTone}`}>
      <div className="lg:w-44 lg:shrink-0">
        {/* Adımın başlığı ekranda yazmaz; ekran okuyucular için durur. */}
        <h2 id="step-title" className="sr-only">
          {step.title}
        </h2>
      </div>
      {/* Adımlar kesik çizgilerle birbirine bağlıdır; geçilen adımlara tıklayarak geri dönülür. */}
      <ol aria-label="Adımlar" className="flex flex-1 items-start">
        {PIZZA_STEPS.map((item, index) => {
          const finished = index < stepIndex
          const current = index === stepIndex
          const clickable = canJumpTo(index)
          const circle = (
            <>
              <span
                className={`grid h-10 w-10 place-items-center rounded-full border-2 text-sm font-bold shadow-md transition ${
                  finished
                    ? 'border-basil bg-basil text-white'
                    : current
                      ? 'border-tomato bg-tomato text-white ring-4 ring-tomato/30'
                      : dark
                        ? 'border-cream/70 bg-black/25 text-cream'
                        : 'border-ink/30 bg-paper text-ink/60'
                } ${clickable ? 'group-hover:scale-110' : ''}`}
              >
                {finished ? (
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M3 8.5l3 3 7-7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span className="whitespace-nowrap text-xs font-semibold sm:text-sm">{item.label}</span>
            </>
          )
          return (
            <li key={item.id} aria-current={index === stepIndex ? 'step' : undefined} className={`flex items-start ${index > 0 ? 'flex-1' : ''}`}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`mx-1 mt-5 h-0 flex-1 border-t-[3px] border-dashed ${
                    index <= stepIndex ? (dark ? 'border-[#9fd68f]' : 'border-basil') : dark ? 'border-cream/60' : 'border-ink/25'
                  }`}
                />
              )}
              {clickable ? (
                <button
                  type="button"
                  onClick={() => jumpTo(index)}
                  title={`${item.label} adımına dön`}
                  className="group flex w-16 cursor-pointer flex-col items-center gap-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-tomato sm:w-20"
                >
                  {circle}
                </button>
              ) : (
                <span className="flex w-16 flex-col items-center gap-1 sm:w-20">{circle}</span>
              )}
            </li>
          )
        })}
      </ol>
      <div className="flex items-center justify-end gap-2 lg:w-44 lg:shrink-0 [text-shadow:none]">
        {stepIndex > 0 && ovenPhase === 'setup' && step.id !== 'teslimat' && (
          <button type="button" className={`${secondaryButton} text-ink`} onClick={() => jumpTo(stepIndex - 1)} disabled={busy}>
            ← Geri
          </button>
        )}
      </div>
    </div>
  )

  const receipt = (
    <div className="space-y-3">
    {/* Sepette bekleyen pizzalar her adımda fişin üstünde listelenir; birine dokununca içindekiler açılır. */}
    {others.length > 0 && !(step.id === 'teslimat' && boxPhase === 'done') && (
      <div className="-rotate-1 bg-[#fdf7dc] px-4 py-3 shadow-[0_2px_3px_rgba(0,0,0,0.18),0_10px_18px_rgba(0,0,0,0.22)]">
        <p className="font-script text-3xl font-bold text-tomato">Sepetindeki pizzalar</p>
        <ul className="mt-1 divide-y divide-dashed divide-ink/25 max-h-[38vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {basket.map((item, index) => index === editIndex ? null : (
            <li key={index} className="py-1">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 py-0.5 [&::-webkit-details-marker]:hidden">
                  <span className="w-12 shrink-0">
                    <PizzaPreview build={{ toppings: item.pizza.toppings, spices: item.pizza.spices }} sauce={item.pizza.sauce} baked />
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-tight font-semibold">
                    {item.quantity > 1 && `${item.quantity} x `}
                    {describePizza(item.pizza)}
                    {/* Kapalıyken de pizzada ne olduğu görünür. */}
                    <span className="block text-xs font-medium text-ink/65 group-open:hidden">{pizzaSummary(item.pizza)}</span>
                  </span>
                  <span className="text-sm font-bold whitespace-nowrap">{formatPrice(lineTotal(pizzaPrice(item.pizza), item.quantity))}</span>
                  <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink/10 text-ink transition group-open:rotate-180">
                    <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 6l4.5 4.5L12.5 6" />
                    </svg>
                  </span>
                </summary>
                <dl className="mt-1 space-y-0.5 pb-1 pl-14 text-[13px] leading-snug">
                  <div>
                    <dt className="inline font-bold">Sos: </dt>
                    <dd className="inline">{findSauce(item.pizza.sauce).name}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">Malzemeler: </dt>
                    <dd className="inline">{normalizeToppings(item.pizza.toppings).map((t) => findTopping(t.toppingId)?.name).filter(Boolean).join(', ') || 'yok'}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">Baharatlar: </dt>
                    <dd className="inline">{(item.pizza.spices ?? []).map((id) => findSpice(id)?.name).filter(Boolean).join(', ') || 'yok'}</dd>
                  </div>
                </dl>
              </details>
              <div className="ml-14 flex flex-wrap items-center gap-2 pb-1">
                {/* Aynı pizzadan bir tane daha (ya da bir eksik) */}
                <span className="flex items-center gap-1 rounded-full bg-ink/10 px-1 py-0.5" role="group" aria-label="Adet">
                  <button
                    type="button"
                    onClick={() => setBasket(basket.map((row, i) => (i === index ? { ...row, quantity: row.quantity - 1 } : row)))}
                    disabled={item.quantity <= 1}
                    className="grid h-6 w-6 place-items-center rounded-full bg-white text-sm font-bold disabled:opacity-40"
                    aria-label="Bir azalt"
                  >
                    −
                  </button>
                  <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setBasket(basket.map((row, i) => (i === index ? { ...row, quantity: row.quantity + 1 } : row)))}
                    disabled={item.quantity >= 10}
                    className="grid h-6 w-6 place-items-center rounded-full bg-white text-sm font-bold disabled:opacity-40"
                    aria-label="Aynı pizzadan bir tane daha ekle"
                  >
                    +
                  </button>
                </span>
                <button
                  type="button"
                  onClick={() => editBasketItem(index)}
                  disabled={busy}
                  className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-cream hover:bg-ink/85 disabled:opacity-40"
                >
                  Pizzayı düzenle
                </button>
                <button
                  type="button"
                  onClick={() => setBasket(basket.filter((_, i) => i !== index))}
                  className="rounded-full border border-tomato px-3 py-1 text-xs font-bold text-tomato hover:bg-tomato hover:text-white"
                >
                  Sepetten çıkar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )}
    <OrderReceipt
      size={size}
      crust={crust}
      sauce={sauce}
      toppings={toppings}
      spices={spices}
      quantity={quantity}
      scroll
      onRemoveTopping={step.id === 'malzeme' && peel === 'none' ? (toppingId) => setToppings((list) => list.filter((item) => item.toppingId !== toppingId)) : undefined}
      onRemoveSpice={step.id === 'baharat' && peel === 'none' ? (spiceId) => setSpices((list) => list.filter((id) => id !== spiceId)) : undefined}
    />
    </div>
  )

  const messageLine = (
    // Yapılan işlem (sos döküldü, malzeme serpildi...) ekranda yazmaz; yalnızca ekran okuyuculara duyurulur.
    <p aria-live="polite" className="sr-only">
      {message}
    </p>
  )

  // Geniş ekranda adım çubuğu her adımda ekranın altına sabitlenir; yeri içeriğe göre kaymaz.
  // Altındaki içerik okunabilsin diye zemin rengine doğru hafif bir geçiş vardır.
  const barDock = (
    <div
      className={`order-2 z-30 lg:fixed lg:inset-x-0 lg:bottom-0 lg:m-0 lg:bg-gradient-to-t lg:to-transparent lg:pt-12 ${
        dark ? 'lg:from-black/60 lg:via-black/30' : steelCounter ? 'lg:from-[#c4c7ca] lg:via-[#c4c7ca]/80' : 'lg:from-[#e9d6b9] lg:via-[#e9d6b9]/80'
      }`}
    >
      <div className="relative mx-auto max-w-[1500px] px-3 pb-4 sm:px-6 lg:px-8 lg:pb-10">
        {dark && <div className="mb-3 lg:absolute lg:inset-x-0 lg:bottom-full lg:mb-1">{messageLine}</div>}
        {(featured || primaryAction) && (
          <div className="mb-5 flex flex-col items-center gap-2 [text-shadow:none]">
            {featured ?? (
              <>
                <div className="flex flex-wrap justify-center gap-3">
                  {/* Sepetteki bir pizza düzenleniyorsa değişiklikler her adımda kaydedilip sepete dönülebilir. */}
                  {editIndex !== null && (
                    <button
                      type="button"
                      onClick={saveEdit}
                      disabled={busy || sauce === null || toppings.length === 0}
                      className="rounded-full border-2 border-forest bg-saffron px-8 py-4 text-xl font-bold whitespace-nowrap text-forest shadow-lg transition hover:bg-saffron/85 disabled:opacity-50"
                    >
                      Kaydet ve sepete dön
                    </button>
                  )}
                  {primaryAction}
                </div>
                {actions && <div className="text-ink [&_button]:px-4 [&_button]:py-1.5 [&_button]:text-sm">{actions}</div>}
              </>
            )}
          </div>
        )}
        {bottomBar}
      </div>
    </div>
  )

  if (ovenScene) {
    return (
      // Fırın adımı tek bir sahnedir: fırın yukarıdan görünür, ayarlar solda, sipariş fişi sağda, pizza ortada küreğin üstünde.
      <div
        className="relative flex flex-1 flex-col overflow-hidden bg-cover bg-center"
        // Sahnenin iki yanı da aynı taş zeminle dolar; ekran ne kadar geniş olursa olsun boşluk görünmez.
        style={{ background: FLOOR, backgroundSize: `100% 100%, calc(min(100vw, (100vh - 4.5rem) * ${SCENE_RATIO}) * ${FLOOR_TILE / 100}) auto` }}
      >
        <h1 className="sr-only">Pizzanı oluştur</h1>
        {/* Kareli mutfak bezleri ekranın sol üst ve sağ alt köşesine serilidir (görsel sağ üst köşe içindir, aynalanır). */}
        {['top-0 left-0 -scale-x-100', 'right-0 bottom-0 -scale-y-100'].map((corner) => (
          <img
            key={corner}
            src={workshopImage('bez-kose')}
            alt=""
            draggable={false}
            className={`pointer-events-none absolute z-[1] w-[min(24vw,26rem)] select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] ${corner}`}
          />
        ))}
        <div className="relative mx-auto w-full" style={{ maxWidth: `calc((100vh - 4.5rem) * ${SCENE_RATIO})` }}>
          <div
            ref={ovenRef}
            className="relative w-full overflow-hidden"
            style={{ aspectRatio: String(SCENE_RATIO), background: FLOOR, backgroundSize: `100% 100%, ${FLOOR_TILE}% auto` }}
          >
            <img
              src={workshopImage('firin-foto')}
              alt="Yukarıdan görünen taş pizza fırını"
              draggable={false}
              className="absolute select-none"
              style={{ ...photoStyle, ...ovenBackStyle(ovenPhase === 'setup') }}
            />
            {stage}
          </div>
          <div className="space-y-4 p-3 lg:contents">
            <div className="lg:absolute lg:top-[13%] lg:left-[1.5%] lg:z-[2] lg:w-[19%]">{tray}</div>
            {/* Telefonda düğmeler ve adımlar pizzanın hemen altında, sipariş fişi onların altındadır. */}
            {barDock}
            <div className="lg:absolute lg:top-[3%] lg:right-[1.5%] lg:z-[2] lg:w-[18vw]">{receipt}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    // Bütün ekranı kaplayan tezgah: seçenekler, sahne ve sipariş fişi yukarıdan görünen tezgahın üstünde durur.
    // İlk dört adımda (hamur, sos, malzeme, baharat) zemin hafif unlu çelik bir şef tezgahıdır, sağ alt köşesinde kareli bez durur.
    // Teslimat adımında ahşap tezgah kalır.
    <div
      className="relative flex-1 overflow-clip bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${workshopImage(steelCounter ? 'tezgah-celik' : 'sahne-tezgah')})`, backgroundColor: steelCounter ? '#c4c7ca' : '#e9d6b9' }}
    >
      {steelCounter && (
        <img
          src={workshopImage('bez-kose')}
          alt=""
          draggable={false}
          className="pointer-events-none absolute right-0 bottom-0 w-[min(26vw,24rem)] -scale-y-100 select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]"
        />
      )}
    {/* Telefonda sıra: (teslimatta adres notu) → pizza → düğmeler ve adımlar → sepet ve sipariş fişi. */}
    <div className="relative mx-auto flex flex-col gap-5 px-3 py-5 sm:px-6 lg:block lg:space-y-5 lg:px-[3vw] lg:pb-48">
      <h1 className="sr-only">Pizzanı oluştur</h1>

      {/* Geniş ekranda seçenekler ekranın en solunda, sipariş fişi en sağında; sahne kalan alanın tam ortasındadır. */}
      {/* Yan sütunlar eşit genişlikte olduğu için sahne sayfanın tam ortasına düşer. */}
      <div
        className={`contents lg:grid lg:min-h-[calc(100vh-17rem)] lg:items-start lg:gap-6 ${step.id === 'teslimat' ? 'lg:grid-cols-[27vw_1fr_27vw]' : 'lg:grid-cols-[21.5vw_1fr_21.5vw]'}`}
      >
        <div
          className={`min-w-0 lg:order-1 lg:block ${step.id === 'teslimat' ? 'mx-auto block w-full max-w-md lg:max-w-none' : 'hidden'} ${step.id === 'malzeme' || step.id === 'baharat' || step.id === 'sos' ? 'lg:w-[19vw]' : step.id === 'teslimat' ? 'lg:w-full' : 'lg:w-[17vw]'}`}
        >
          {tray}
        </div>

        <section className="order-1 min-w-0 space-y-4 lg:order-2 lg:self-center" aria-labelledby="step-title">
          {/* Telefonda tepsi, sürükleme mesafesi kısa olsun diye sahnenin hemen üstünde durur. */}
          {tray && step.id !== 'teslimat' && <div className="lg:hidden">{tray}</div>}

          <div className="relative px-2 py-2 sm:px-6 lg:px-0">{stage}</div>

          {messageLine}


        </section>

        <div className="order-3 min-w-0 lg:sticky lg:top-24 lg:w-[18vw]">
          {receipt}
        </div>

      </div>

      {barDock}

    </div>
    </div>
  )
}
