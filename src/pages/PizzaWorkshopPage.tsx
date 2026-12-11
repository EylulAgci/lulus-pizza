import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import AmountDialog from '../components/workshop/AmountDialog'
import IngredientTray from '../components/workshop/IngredientTray'
import KitchenTimer from '../components/workshop/KitchenTimer'
import NotePaper, { type NoteSection } from '../components/workshop/NotePaper'
import { OvenHeat, type OvenMouth } from '../components/workshop/OvenFire'
import OvenThermometer from '../components/workshop/OvenThermometer'
import PizzaPreview from '../components/workshop/PizzaPreview'
import PourAnimation, { POUR_MS } from '../components/workshop/PourAnimation'
import { useToast } from '../context/toastContext'
import {
  DEFAULT_BAKE,
  DOUGH_INGREDIENTS,
  doneness,
  findTopping,
  PIZZA_STEPS,
  SAUCE_INGREDIENTS,
  TOPPINGS,
  workshopImage,
} from '../data/pizzaWorkshop'
import type { AddedIngredient, BakeSetting, PlacedTopping, WorkshopIngredient } from '../interfaces/workshop'
import { pizzaToRecipe } from '../services/pizzaRecipe'
import { createRecipe, newItemId } from '../services/recipeStorage'

type Point = { x: number; y: number } | null
/** Fırın adımının aşamaları: ayar, küreğe alıp fırına koyma, pişme, küreğe alıp çıkarma, bitti. */
type OvenPhase = 'setup' | 'loading' | 'baking' | 'unloading' | 'done'

const MIX_MS = 2800
const COOK_MS = 2800
const ROLL_MS = 1800
const SAUCE_POUR_MS = 1500
const PEEL_IN_MS = 800
const PEEL_OUT_MS = 900
const BAKE_MS = 5000
const LOAD_MS = 1800
const UNLOAD_MS = 1600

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

/**
 * Dökülen malzemelerin indiği yer (sahneye göre %). Mikserin başı kasenin üstünü kapattığı için
 * malzemeler kasenin sol tarafından dökülür; tencerede üstü açık olduğundan sağdan.
 */
const MIXER_MOUTH = { left: 21, top: 46 }
const POT_MOUTH = { left: 36, top: 27 }
/** Mikser çalışırken sırayla gösterilen kareler ve her karenin ekranda kalma süresi. */
const HOOK_FRAMES = ['mikser-kanca-1', 'mikser-kanca-2', 'mikser-kanca-3']
const HOOK_FRAME_MS = 110
/** Karelerin yalnızca kase ve kanca bölgesi kullanılır (görsele göre %); gövde hep aynı kalır. */
const HOOK_CLIP = 'inset(33% 36% 40% 12%)'

const isInside = (point: { x: number; y: number }, element: HTMLElement | null) => {
  if (!element) return false
  const rect = element.getBoundingClientRect()
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
}

const primaryButton =
  'rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:bg-tomato/40'
const secondaryButton = 'rounded-full border border-line bg-paper px-5 py-3 font-semibold transition hover:border-ink disabled:opacity-40'

const definitionsOf = (section: NoteSection) => (section === 'dough' ? DOUGH_INGREDIENTS : SAUCE_INGREDIENTS)

const DONENESS_MESSAGE = {
  pale: 'Pizza biraz soluk kaldı; bir dahaki sefere sıcaklığı veya süreyi artırabilirsin.',
  ok: 'Afiyet olsun! Pizzan tam kıvamında pişti.',
  burnt: 'Kenarlar biraz yanmış; bir dahaki sefere sıcaklığı veya süreyi azaltabilirsin.',
}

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

export default function PizzaWorkshopPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [stepIndex, setStepIndex] = useState(0)
  const [message, setMessage] = useState('')

  const [dough, setDough] = useState<AddedIngredient[]>([])
  const [doughMixed, setDoughMixed] = useState(false)
  const [mixing, setMixing] = useState(false)

  const [sauce, setSauce] = useState<AddedIngredient[]>([])
  const [sauceCooked, setSauceCooked] = useState(false)
  const [cooking, setCooking] = useState(false)

  /** Miktar penceresinde açık olan malzeme. */
  const [dialog, setDialog] = useState<{ section: NoteSection; id: string } | null>(null)
  /** Şu an dökülmekte olan malzemeler (yalnızca animasyon için). */
  const [pours, setPours] = useState<{ key: string; ingredient: WorkshopIngredient }[]>([])

  const [rolled, setRolled] = useState(false)
  const [rolling, setRolling] = useState(false)
  const [sauced, setSauced] = useState(false)
  const [pouringSauce, setPouringSauce] = useState(false)

  const [toppings, setToppings] = useState<PlacedTopping[]>([])
  const [spreadFrom, setSpreadFrom] = useState<{ toppingId: string; x: number; y: number } | null>(null)
  /** Malzemeler bitince kürek pizzanın altına girer (`in`) ve pizzayla birlikte aşağı kayar (`out`). */
  const [peel, setPeel] = useState<'none' | 'in' | 'out'>('none')

  const [bake, setBake] = useState<BakeSetting>(DEFAULT_BAKE)
  const [ovenPhase, setOvenPhase] = useState<OvenPhase>('setup')
  const [bakeProgress, setBakeProgress] = useState(0)
  const [title, setTitle] = useState('Benim Pizzam')
  const [servings, setServings] = useState(2)

  const dropZone = useRef<HTMLDivElement>(null)
  const pizzaRef = useRef<HTMLDivElement>(null)
  const ovenRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const step = PIZZA_STEPS[stepIndex]
  const ovenBusy = ovenPhase === 'loading' || ovenPhase === 'baking' || ovenPhase === 'unloading'
  const busy = mixing || cooking || rolling || pouringSauce || peel !== 'none' || ovenBusy || pours.length > 0
  const result = doneness(bake)

  // Sayfadan çıkılırsa bekleyen animasyon zamanlayıcıları temizlenir.
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  // ---- Hamur ve sos: miksere / tencereye ekleme ----

  const listOf = (section: NoteSection) => (section === 'dough' ? dough : sauce)
  const setListOf = (section: NoteSection) => (section === 'dough' ? setDough : setSauce)

  function handleContainerAdd(section: NoteSection, id: string, point: Point) {
    if (point && !isInside(point, dropZone.current)) {
      setMessage(`Malzemeyi ${section === 'dough' ? 'miksere' : 'tencereye'} bırakmalısın.`)
      return
    }
    setMessage('')
    setDialog({ section, id })
  }

  function confirmAmount(amount: number, unit: string) {
    if (!dialog) return
    const { section, id } = dialog
    const definition = definitionsOf(section).find((d) => d.id === id)
    setDialog(null)
    if (!definition) return
    const exists = listOf(section).some((item) => item.ingredientId === id)
    if (exists) {
      setListOf(section)((list) => list.map((item) => (item.ingredientId === id ? { ...item, amount, unit } : item)))
      setMessage(`${definition.name} güncellendi.`)
      return
    }
    setListOf(section)((list) => [...list, { ingredientId: id, amount, unit }])
    setMessage(`${definition.name} ${section === 'dough' ? 'miksere' : 'tencereye'} ekleniyor...`)
    const key = newItemId()
    setPours((list) => [...list, { key, ingredient: definition }])
    later(() => setPours((list) => list.filter((pour) => pour.key !== key)), POUR_MS)
  }

  function removeIngredient(section: NoteSection, id: string) {
    setListOf(section)((list) => list.filter((item) => item.ingredientId !== id))
  }

  /** Mikser çalışır, hamur olur ve sos adımına geçilir. */
  function mixDough() {
    setMixing(true)
    setMessage('Mikser çalışıyor, hamur yoğruluyor...')
    later(() => {
      setMixing(false)
      setDoughMixed(true)
      setMessage('Hamur hazır!')
    }, MIX_MS)
    later(() => goTo(1), MIX_MS + 900)
  }

  /** Sos ocakta karıştırılarak pişer ve malzeme adımına geçilir. */
  function cookSauce() {
    setCooking(true)
    setMessage('Sos kaynıyor, kaşıkla karıştırılıyor...')
    later(() => {
      setCooking(false)
      setSauceCooked(true)
      setMessage('Sos pişti!')
    }, COOK_MS)
    later(() => goTo(2), COOK_MS + 900)
  }

  // ---- Hamur açma ve soslama: malzeme adımına geçilince kendiliğinden ----

  function rollAndSauce() {
    setRolling(true)
    setMessage('Hamur merdaneyle açılıyor...')
    later(() => {
      setRolling(false)
      setRolled(true)
      setPouringSauce(true)
      setMessage('Sos hamura dökülüyor...')
    }, ROLL_MS)
    later(() => {
      setPouringSauce(false)
      setSauced(true)
      setMessage('Hamur hazır. Malzemeleri pizzanın üstüne getir.')
    }, ROLL_MS + SAUCE_POUR_MS)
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

  /** Kürek pizzanın altına girer, pizzayla birlikte aşağı kayar ve fırın adımına geçilir. */
  function carryToOven() {
    setMessage('Pizza küreğe alınıyor...')
    setPeel('in')
    later(() => setPeel('out'), PEEL_IN_MS + 250)
    later(() => {
      setPeel('none')
      goTo(3)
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
      setMessage(`Pizza ${bake.temperature} °C'de pişiyor...`)
      const ticks = 30
      for (let tick = 1; tick <= ticks; tick++) later(() => setBakeProgress(tick / ticks), (BAKE_MS / ticks) * tick)
    }, LOAD_MS)
    later(() => {
      setOvenPhase('unloading')
      setMessage('Kürekle fırından çıkarılıyor...')
    }, LOAD_MS + BAKE_MS)
    later(() => {
      setOvenPhase('done')
      setMessage(DONENESS_MESSAGE[result])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, LOAD_MS + BAKE_MS + UNLOAD_MS + 300)
  }

  function save() {
    const name = title.trim()
    if (!name) {
      setMessage('Pizzana bir ad ver.')
      return
    }
    const recipe = createRecipe(pizzaToRecipe({ title: name.slice(0, 80), servings, dough, sauce, toppings, bake }))
    showToast('Pizzan tariflere eklendi')
    navigate(`/tarif/${recipe.id}`)
  }

  function restart() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    setStepIndex(0)
    setDough([])
    setDoughMixed(false)
    setMixing(false)
    setSauce([])
    setSauceCooked(false)
    setCooking(false)
    setDialog(null)
    setPours([])
    setRolled(false)
    setRolling(false)
    setSauced(false)
    setPouringSauce(false)
    setToppings([])
    setSpreadFrom(null)
    setPeel('none')
    setBake(DEFAULT_BAKE)
    setOvenPhase('setup')
    setBakeProgress(0)
    setMessage('')
  }

  // ---- Adım geçişleri ----

  function goTo(index: number) {
    setStepIndex(index)
    setMessage('')
    if (PIZZA_STEPS[index].id === 'malzeme' && !rolled) rollAndSauce()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function next() {
    if (step.id === 'hamur' && !doughMixed) return mixDough()
    if (step.id === 'sos' && !sauceCooked) return cookSauce()
    if (step.id === 'malzeme') return carryToOven()
    goTo(stepIndex + 1)
  }

  const nextLabel =
    step.id === 'hamur' && !doughMixed
      ? 'Mikseri çalıştır →'
      : step.id === 'sos' && !sauceCooked
        ? 'Sosu pişir →'
        : step.id === 'malzeme'
          ? 'Fırına götür →'
          : 'Sonraki adım →'
  const canContinue = [dough.length > 0, sauce.length > 0, toppings.length > 0, false][stepIndex]
  const continueHint = ['Önce miksere malzeme ekle.', 'Önce tencereye malzeme ekle.', 'Devam etmek için en az bir malzeme serp.', ''][stepIndex]

  const done = [
    doughMixed && 'Hamur mikserde yoğruldu',
    sauceCooked && 'Sos ocakta pişirildi',
    rolled && 'Hamur merdaneyle açıldı',
    sauced && 'Sos hamura sürüldü',
    ovenPhase === 'done' && `Pizza ${bake.temperature} °C'de ${bake.minutes} dakika pişti`,
  ].filter((text): text is string => Boolean(text))

  // ---- Görünüm ----

  const pourAnimations = (mouth: { left: number; top: number }, side: 'left' | 'right') =>
    pours.map((pour) => <PourAnimation key={pour.key} ingredient={pour.ingredient} mouth={mouth} side={side} />)

  let stage: ReactNode
  let tray: ReactNode = null
  let actions: ReactNode = null

  if (step.id === 'hamur') {
    stage = (
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-xl lg:max-w-[min(36rem,calc(100vh-17rem))] lg:translate-y-[12vh]">
        <div className={`absolute inset-0 ${mixing ? 'animate-[mixer-run_0.09s_linear_infinite]' : ''}`}>
          <img src={workshopImage('mikser-bos')} alt="Stand mikser" draggable={false} className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-xl" />
          {doughMixed && (
            <img src={workshopImage('mikser-hamur')} alt="Kasede yoğrulmuş hamur" draggable={false} className="absolute inset-0 h-full w-full select-none object-contain" />
          )}
          {mixing &&
            // Kancanın farklı açılarda olduğu kareler sırayla gösterilir; kanca dönüyormuş gibi görünür.
            HOOK_FRAMES.map((frame, index) => (
              <img
                key={frame}
                src={workshopImage(frame)}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full select-none object-contain"
                style={{
                  clipPath: HOOK_CLIP,
                  animation: `frame-cycle ${HOOK_FRAME_MS * HOOK_FRAMES.length}ms steps(1, end) ${-HOOK_FRAME_MS * index}ms infinite`,
                }}
              />
            ))}
        </div>
        {mixing && (
          <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-ink/75 px-3 py-1 text-sm font-semibold text-cream">
            <span className="h-2 w-2 animate-pulse rounded-full bg-basil" />
            Çalışıyor
          </span>
        )}
        {pourAnimations(MIXER_MOUTH, 'left')}
      </div>
    )
    tray = (
      <IngredientTray
        title="Hamur malzemeleri"
        items={DOUGH_INGREDIENTS}
        selected={dough.map((item) => item.ingredientId)}
        disabled={doughMixed || mixing}
        onAdd={(id, point) => handleContainerAdd('dough', id, point)}
      />
    )
  } else if (step.id === 'sos') {
    // Tencerenin içi: malzeme eklendikçe çiğ domates sosu belirir, pişince koyulaşır.
    const fill = sauceCooked || cooking ? 1 : sauce.length ? Math.min(0.9, 0.5 + sauce.length * 0.1) : 0
    stage = (
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-xl lg:max-w-[min(36rem,calc(100vh-17rem))]">
        <img src={workshopImage('ocak-bos')} alt="Ocakta sos tenceresi" draggable={false} className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-xl" />
        <img
          src={workshopImage('ocak-sos')}
          alt={sauce.length ? 'Tencerede domates sosu' : ''}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
          style={{
            opacity: fill,
            filter: sauceCooked ? 'none' : 'saturate(0.85) brightness(1.08)',
            transition: `opacity 600ms ease-out, filter ${cooking ? COOK_MS : 600}ms ease-in-out`,
          }}
        />
        {cooking &&
          [0, 1, 2].map((index) => (
            <span
              key={index}
              aria-hidden="true"
              className="absolute h-10 w-10 rounded-full bg-white/70 blur-md"
              style={{ left: `${POT_MOUTH.left - 8 + index * 8}%`, top: `${POT_MOUTH.top - 12}%`, animation: `steam 2.2s ease-out ${index * 0.6}s infinite` }}
            />
          ))}
        {cooking && (
          // Kaşığın sosa batan kısmı tencerenin ağız çizgisinin altında kalır, yalnızca sapı görünür.
          <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 0 ${100 - POT_MOUTH.top - 3}% 0)` }}>
            <div className="absolute h-[36%] w-[36%] animate-[spoon-stir_1s_ease-in-out_infinite]" style={{ left: `${POT_MOUTH.left - 14}%`, top: `${POT_MOUTH.top - 22}%` }}>
              {/* Görselde kaşığın çukuru solda; -70 derece çevrilince çukur sosa, sap sağ üste bakar. */}
              <img src={workshopImage('kasik')} alt="" className="h-full w-full object-contain drop-shadow-lg" style={{ transform: 'rotate(-70deg)' }} />
            </div>
          </div>
        )}
        {pourAnimations(POT_MOUTH, 'right')}
      </div>
    )
    tray = (
      <IngredientTray
        title="Sos malzemeleri"
        items={SAUCE_INGREDIENTS}
        selected={sauce.map((item) => item.ingredientId)}
        disabled={sauceCooked || cooking}
        onAdd={(id, point) => handleContainerAdd('sauce', id, point)}
      />
    )
  } else if (step.id === 'malzeme') {
    stage = sauced ? (
      <div className="relative mx-auto w-full max-w-xl lg:max-w-[min(36rem,calc(100vh-17rem))]">
        <div
          ref={pizzaRef}
          className="relative"
          style={peel === 'out' ? { animation: `slide-down ${PEEL_OUT_MS}ms ease-in forwards` } : undefined}
        >
          {peel !== 'none' && <Peel style={{ animation: peel === 'in' ? `peel-in ${PEEL_IN_MS}ms ease-out` : undefined }} />}
          <PizzaPreview build={{ toppings }} spreadFrom={spreadFrom} className="relative" />
        </div>
      </div>
    ) : (
      <div className="relative mx-auto aspect-square w-full max-w-xl lg:max-w-[min(36rem,calc(100vh-17rem))]">
        <img
          src={workshopImage('acik-hamur')}
          alt="Açılmış pizza hamuru"
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none object-contain transition-all duration-[1600ms] ease-out ${rolled || rolling ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
        />
        <img
          src={workshopImage('hamur-top')}
          alt=""
          draggable={false}
          className={`absolute inset-0 m-auto h-[45%] w-[45%] select-none object-contain transition-all duration-[1600ms] ease-out ${rolled || rolling ? 'scale-[2] opacity-0' : 'opacity-100'}`}
        />
        <img
          src={workshopImage('soslu-hamur')}
          alt=""
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-[1200ms] ${pouringSauce ? 'opacity-100' : 'opacity-0'}`}
        />
        {!rolled && (
          <img
            src={workshopImage('merdane')}
            alt=""
            draggable={false}
            className={`pointer-events-none absolute top-1/2 left-1/2 w-[95%] select-none drop-shadow-xl ${rolling ? 'animate-[roll_0.9s_ease-in-out_2]' : '-translate-x-1/2 -translate-y-[84%]'}`}
          />
        )}
        {pouringSauce && (
          <img
            src={workshopImage('tencere-sos')}
            alt=""
            className="pointer-events-none absolute -top-[8%] -right-[6%] w-[45%] origin-bottom-left animate-[pour_1.5s_ease-in-out] drop-shadow-xl"
          />
        )}
      </div>
    )
    tray = (
      <IngredientTray
        title="Malzemeler"
        items={TOPPINGS}
        selected={toppings.map((item) => item.toppingId)}
        disabled={!sauced || peel !== 'none'}
        ghost={(item) => <HandGhost image={item.image} />}
        metal
        onAdd={addTopping}
      />
    )
    actions =
      sauced && peel === 'none' ? (
        <button type="button" className={secondaryButton} onClick={() => setToppings([])} disabled={toppings.length === 0}>
          Hepsini kaldır
        </button>
      ) : null
  } else if (ovenPhase === 'done') {
    stage = (
      <div className="mx-auto w-full max-w-xl animate-[float-in_0.6s_ease-out]">
        <PizzaPreview build={{ toppings }} baked doneness={result} />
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
            : undefined
    const pizzaAnimation =
      ovenPhase === 'loading' ? `pizza-in ${LOAD_MS}ms ease-in-out forwards` : ovenPhase === 'unloading' ? `pizza-out ${UNLOAD_MS}ms ease-in-out forwards` : undefined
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
          <PizzaPreview build={{ toppings }} />
          {/* Pişme ilerledikçe pişmiş hali yavaş yavaş belirir; fırından çıkarken pişmiş haliyle görünür. */}
          <div className="absolute inset-0" style={{ opacity: ovenPhase === 'unloading' ? 1 : bakeProgress }}>
            <PizzaPreview build={{ toppings }} baked doneness={result} />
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

  const dialogIngredient = dialog ? (definitionsOf(dialog.section).find((d) => d.id === dialog.id) ?? null) : null
  const dialogCurrent = dialog ? (listOf(dialog.section).find((item) => item.ingredientId === dialog.id) ?? null) : null

  // Fırın adımında malzeme tepsisi yoktur; süre ve sıcaklık ayarı onun yerinde, sahnenin solunda durur.
  const ovenScene = step.id === 'firin' && ovenPhase !== 'done'
  if (ovenScene) {
    tray = (
      // Kart yok: zamanlayıcı ve termometre doğrudan taş zeminin üstünde durur; yazılar zeminde okunsun diye açık renkli ve gölgelidir.
      <div className="grid grid-cols-2 gap-3 text-cream [text-shadow:0_2px_6px_rgba(0,0,0,0.7)] lg:block lg:space-y-4">
        <div className="text-center">
          <p className="mb-2 flex items-center justify-center gap-2 text-lg font-bold">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-cream" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2M9 2h6" />
            </svg>
            Süre
          </p>
          <KitchenTimer
            value={bake.minutes}
            onChange={(minutes) => setBake((current) => ({ ...current, minutes }))}
            remaining={ovenPhase === 'setup' ? null : bake.minutes * (1 - bakeProgress)}
          />
        </div>
        <div className="text-center">
          <p className="mb-2 flex items-center justify-center gap-2 text-lg font-bold">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-cream" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M10 13.5V5a2 2 0 1 1 4 0v8.5a4 4 0 1 1-4 0z" />
            </svg>
            Sıcaklık
          </p>
          <OvenThermometer value={bake.temperature} onChange={(temperature) => setBake((current) => ({ ...current, temperature }))} disabled={ovenPhase !== 'setup'} />
        </div>
      </div>
    )
  }

  // Alt çubuktaki ana düğme: fırında pizzayı fırına verir, diğer adımlarda bir sonraki işe geçer.
  const primaryAction = ovenScene ? (
    <button type="button" className={`${primaryButton} gap-2 whitespace-nowrap px-6 py-3 text-base`} onClick={startBaking} disabled={ovenPhase !== 'setup'}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M7 6.5h.01M11 6.5h.01M8 14h8" />
      </svg>
      {ovenPhase === 'setup' ? 'Tamam, fırına ver' : 'Pişiyor...'}
    </button>
  ) : stepIndex < PIZZA_STEPS.length - 1 ? (
    <button type="button" className={`${primaryButton} whitespace-nowrap px-6 py-3 text-base`} onClick={next} disabled={!canContinue || busy} title={canContinue ? undefined : continueHint}>
      {nextLabel}
    </button>
  ) : null

  // Daha önce geçilen bir adıma (pizza bittiyse herhangi bir adıma) dönülebilir; fırın yeniden ayara hazırlanır.
  const canJumpTo = (index: number) => !busy && (index < stepIndex || (ovenPhase === 'done' && index <= stepIndex))
  function jumpTo(index: number) {
    if (!canJumpTo(index)) return
    setOvenPhase('setup')
    setBakeProgress(0)
    goTo(index)
  }

  // Alt kısım beyaz bir kutu değildir: başlık, adımlar ve düğme doğrudan sahnenin üstünde durur.
  // Koyu taş zeminli fırın sahnesinde yazılar açık renkli, açık renkli tezgahta koyu renklidir.
  const dark = ovenScene
  const textTone = dark ? 'text-cream [text-shadow:0_2px_6px_rgba(0,0,0,0.75)]' : 'text-ink'
  const softTone = dark ? 'text-cream/85' : 'text-ink/70'
  const bottomBar = (
    <div className={`flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8 ${textTone}`}>
      <div className="lg:w-64 lg:shrink-0">
        <h2 id="step-title" className="text-xl font-bold">
          {ovenPhase === 'done' ? 'Pizzan hazır!' : step.title}
        </h2>
        <p className={`mt-1 text-sm ${softTone}`}>{ovenPhase === 'done' ? 'Pizzana bir ad ver ve tariflerine kaydet.' : step.hint}</p>
        <p className="mt-2 flex gap-4 text-xs">
          <Link to="/atolye" className={`font-medium hover:underline ${softTone}`}>
            ← Atölye
          </Link>
          <button type="button" onClick={restart} className={`font-semibold underline-offset-4 hover:underline ${softTone}`}>
            Baştan başla
          </button>
        </p>
      </div>
      {/* Adımlar kesik çizgilerle birbirine bağlıdır; geçilen adımlara tıklayarak geri dönülür. */}
      <ol aria-label="Adımlar" className="flex flex-1 items-start">
        {PIZZA_STEPS.map((item, index) => {
          const finished = index < stepIndex || (index === stepIndex && ovenPhase === 'done')
          const current = index === stepIndex && ovenPhase !== 'done'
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
      <div className="flex items-center justify-end gap-2 [text-shadow:none]">
        {stepIndex > 0 && ovenPhase === 'setup' && (
          <button type="button" className={`${secondaryButton} text-ink`} onClick={() => jumpTo(stepIndex - 1)} disabled={busy}>
            ← Geri
          </button>
        )}
        {primaryAction}
      </div>
    </div>
  )

  const notePaper = (
    <NotePaper
      dough={dough}
      sauce={sauce}
      toppings={toppings}
      done={done}
      editable={
        step.id === 'hamur' && !doughMixed && !mixing
          ? 'dough'
          : step.id === 'sos' && !sauceCooked && !cooking
            ? 'sauce'
            : step.id === 'malzeme' && sauced && peel === 'none'
              ? 'toppings'
              : null
      }
      onEdit={(section, id) => setDialog({ section, id })}
      onRemove={removeIngredient}
      onRemoveTopping={(toppingId) => setToppings((list) => list.filter((item) => item.toppingId !== toppingId))}
    />
  )

  const messageLine = (
    <p aria-live="polite" className="mx-auto min-h-6 w-fit rounded-full bg-paper/85 px-4 text-center font-medium text-ink/80 shadow-sm empty:invisible">
      {message}
    </p>
  )

  // Geniş ekranda adım çubuğu her adımda ekranın altına sabitlenir; yeri içeriğe göre kaymaz.
  // Altındaki içerik okunabilsin diye zemin rengine doğru hafif bir geçiş vardır.
  const barDock = (
    <div
      className={`z-30 lg:fixed lg:inset-x-0 lg:bottom-0 lg:m-0 lg:bg-gradient-to-t lg:to-transparent lg:pt-12 ${
        dark ? 'lg:from-black/60 lg:via-black/30' : 'lg:from-[#e9d6b9] lg:via-[#e9d6b9]/80'
      }`}
    >
      <div className="relative mx-auto max-w-[1500px] px-3 pb-4 sm:px-6 lg:px-8 lg:pb-10">
        {dark && <div className="mb-3 lg:absolute lg:inset-x-0 lg:bottom-full lg:mb-1">{messageLine}</div>}
        {bottomBar}
      </div>
    </div>
  )

  const amountDialog = (
    <AmountDialog
      ingredient={dialogIngredient}
      initial={dialogCurrent ? { amount: dialogCurrent.amount, unit: dialogCurrent.unit } : null}
      editing={Boolean(dialogCurrent)}
      onConfirm={confirmAmount}
      onCancel={() => setDialog(null)}
    />
  )

  if (ovenScene) {
    return (
      // Fırın adımı tek bir sahnedir: fırın yukarıdan görünür, ayarlar solda, tarif sağda, pizza ortada küreğin üstünde.
      <div
        className="relative flex flex-1 flex-col overflow-hidden bg-cover bg-center"
        // Sahnenin iki yanı da aynı taş zeminle dolar; ekran ne kadar geniş olursa olsun boşluk görünmez.
        style={{ background: FLOOR, backgroundSize: `100% 100%, calc(min(100vw, (100vh - 4rem) * ${SCENE_RATIO}) * ${FLOOR_TILE / 100}) auto` }}
      >
        <h1 className="sr-only">Pizza atölyesi</h1>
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
        <div className="relative mx-auto w-full" style={{ maxWidth: `calc((100vh - 4rem) * ${SCENE_RATIO})` }}>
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
            <div className="lg:absolute lg:top-[15%] lg:right-[1.5%] lg:z-[2] lg:w-[18vw]">{notePaper}</div>
            {barDock}
          </div>
        </div>
        {amountDialog}
      </div>
    )
  }

  return (
    // Bütün ekranı kaplayan tezgah: malzemeler, sahne ve tarif kağıdı tezgahın üstünde durur.
    // Hamur adımında mikser yandan göründüğü için arka plan karşıdan çekilmiş gerçek bir mutfak tezgahı fotoğrafıdır.
    // Tezgah fotoğrafın altında dar bir şerit olduğundan görsel alttan hizalanır ve mikser biraz aşağı inerek tezgaha
    // basar. Telefonda sayfa uzun olduğundan görsel ekran boyunda üstte durur. Diğer adımlarda tezgah yukarıdan görünür.
    <div
      className="relative isolate flex-1 overflow-clip"
      style={{ backgroundColor: step.id === 'hamur' ? '#dcc4a0' : '#e9d6b9' }}
    >
    {/* Arka plan ayrı bir katmandır: hamur adımında fotoğraf, mikser öne çıksın diye hafifçe bulanıklaştırılır (alan derinliği). */}
    <div
      aria-hidden="true"
      className={`absolute inset-0 -z-10 bg-no-repeat ${
        step.id === 'hamur'
          ? 'scale-[1.02] bg-[length:auto_45rem] bg-top blur-[2.5px] lg:bg-cover lg:bg-bottom'
          : 'bg-cover bg-center'
      }`}
      style={{ backgroundImage: `url(${workshopImage(step.id === 'hamur' ? 'sahne-masa' : 'sahne-tezgah')})` }}
    />
    <div className="mx-auto space-y-5 px-3 py-5 sm:px-6 lg:px-[3vw] lg:pb-48">
      <h1 className="sr-only">Pizza atölyesi</h1>

      {/* Geniş ekranda malzeme tepsisi ekranın en solunda, tarif kağıdı en sağında; sahne kalan alanın tam ortasındadır. */}
      {/* Yan sütunlar eşit genişlikte olduğu için sahne sayfanın tam ortasına düşer. */}
      <div className="grid gap-6 lg:min-h-[calc(100vh-17rem)] lg:grid-cols-[21.5vw_1fr_21.5vw] lg:items-start">
        <div
          className={`hidden min-w-0 lg:order-1 lg:block ${step.id === 'malzeme' ? 'lg:w-[min(17vw,calc((100vh-20rem)*0.45))]' : 'lg:w-[17vw]'}`}
        >
          {tray}
        </div>

        <section className="order-1 min-w-0 space-y-4 lg:order-2 lg:self-center" aria-labelledby="step-title">
          {/* Telefonda tepsi, sürükleme mesafesi kısa olsun diye sahnenin hemen üstünde durur. */}
          {tray && <div className="lg:hidden">{tray}</div>}

          <div className="relative px-2 py-2 sm:px-6">{stage}</div>

          {messageLine}

          {actions && <div className="flex flex-wrap justify-center gap-3">{actions}</div>}

          {ovenPhase === 'done' && (
            <form
              className="mx-auto max-w-md space-y-4 rounded-3xl border border-line bg-paper p-5"
              onSubmit={(event) => {
                event.preventDefault()
                save()
              }}
            >
              <div>
                <label htmlFor="pizza-name" className="mb-1 block text-sm font-semibold">
                  Pizzanın adı
                </label>
                <input
                  id="pizza-name"
                  value={title}
                  maxLength={80}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-tomato focus:ring-2 focus:ring-tomato/20"
                />
              </div>
              <div>
                <label htmlFor="pizza-servings" className="mb-1 block text-sm font-semibold">
                  Kaç kişilik?
                </label>
                <select
                  id="pizza-servings"
                  value={servings}
                  onChange={(event) => setServings(Number(event.target.value))}
                  className="w-full rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-tomato"
                >
                  {[1, 2, 3, 4, 6, 8].map((value) => (
                    <option key={value} value={value}>
                      {value} kişilik
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" className={secondaryButton} onClick={restart}>
                  Yeni pizza yap
                </button>
                <button type="submit" className={primaryButton}>
                  Tariflerime kaydet
                </button>
              </div>
            </form>
          )}

        </section>

        <div className="order-3 min-w-0 lg:sticky lg:top-24 lg:w-[18vw]">
          {notePaper}
        </div>
      </div>

      {barDock}

      {amountDialog}
    </div>
    </div>
  )
}
