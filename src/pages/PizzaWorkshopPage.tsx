import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import AmountDialog from '../components/workshop/AmountDialog'
import IngredientTray from '../components/workshop/IngredientTray'
import KitchenTimer from '../components/workshop/KitchenTimer'
import NotePaper, { type NoteSection } from '../components/workshop/NotePaper'
import PizzaPreview from '../components/workshop/PizzaPreview'
import PourAnimation, { POUR_MS } from '../components/workshop/PourAnimation'
import { useToast } from '../context/toastContext'
import {
  BAKE_LIMITS,
  DEFAULT_BAKE,
  DOUGH_INGREDIENTS,
  doneness,
  findTopping,
  PIZZA_STEPS,
  REQUIRED_DOUGH,
  REQUIRED_SAUCE,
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
const BAKE_MS = 4500
/** Malzemelerin bırakılabileceği daire (pizza çapına oranla yarıçap). */
const PIZZA_RADIUS = 0.45

/**
 * Dökülen malzemelerin indiği yer (sahneye göre %). Mikserin başı kasenin üstünü kapattığı için
 * malzemeler kasenin sol tarafından dökülür; tencerede üstü açık olduğundan sağdan.
 */
const MIXER_MOUTH = { left: 21, top: 46 }
const POT_MOUTH = { left: 31, top: 29 }
/** Mikserin yoğurma kancasının bulunduğu bölge (görsele göre %) ve döndüğü eksen. */
const HOOK_CLIP = 'inset(35% 54% 46% 30%)'
const HOOK_AXIS = '38.3% 50%'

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
      src={workshopImage('kurek')}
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

  function missing(list: AddedIngredient[], required: string[], definitions: WorkshopIngredient[]) {
    return required.filter((id) => !list.some((item) => item.ingredientId === id)).map((id) => definitions.find((d) => d.id === id)?.name ?? id)
  }

  /** Mikser çalışır, hamur olur ve sos adımına geçilir. */
  function mixDough() {
    const lacking = missing(dough, REQUIRED_DOUGH, DOUGH_INGREDIENTS)
    if (lacking.length) {
      setMessage(`Hamur için önce şunları ekle: ${lacking.join(', ')}.`)
      return
    }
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
    const lacking = missing(sauce, REQUIRED_SAUCE, SAUCE_INGREDIENTS)
    if (lacking.length) {
      setMessage(`Sos için önce şunu ekle: ${lacking.join(', ')}.`)
      return
    }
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
    setOvenPhase('loading')
    setMessage('Pizza küreğe alındı, fırına giriyor...')
    later(() => {
      setOvenPhase('baking')
      setMessage(`Pizza ${bake.temperature} °C'de pişiyor...`)
      const ticks = 30
      for (let tick = 1; tick <= ticks; tick++) later(() => setBakeProgress(tick / ticks), (BAKE_MS / ticks) * tick)
    }, 1300)
    later(() => {
      setOvenPhase('unloading')
      setMessage('Kürekle fırından çıkarılıyor...')
    }, 1300 + BAKE_MS + 200)
    later(() => {
      setOvenPhase('done')
      setMessage(DONENESS_MESSAGE[result])
    }, 1300 + BAKE_MS + 200 + PEEL_IN_MS + PEEL_OUT_MS)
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
    // Kasedeki karışım: malzeme eklendikçe kasede yükselir, mikser çalışınca pürüzsüz hamura dönüşür.
    const fill = doughMixed || mixing ? 1 : dough.length ? Math.min(0.9, 0.45 + dough.length * 0.1) : 0
    const fillTop = doughMixed || mixing ? 0 : 47 - dough.length * 1.6
    stage = (
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-md">
        <div className={`absolute inset-0 ${mixing ? 'animate-[mixer-run_0.09s_linear_infinite]' : ''}`}>
          <img src={workshopImage('mikser-bos')} alt="Stand mikser" draggable={false} className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-xl" />
          <img
            src={workshopImage('mikser-hamur')}
            alt={doughMixed ? 'Kasede yoğrulmuş hamur' : ''}
            draggable={false}
            className="absolute inset-0 h-full w-full select-none object-contain"
            style={{
              opacity: fill,
              clipPath: `inset(${fillTop}% 0 0 0)`,
              filter: doughMixed ? 'none' : 'brightness(1.15) saturate(0.45)',
              transition: `opacity ${mixing ? MIX_MS : 500}ms ease-in-out, filter ${mixing ? MIX_MS : 500}ms ease-in-out, clip-path ${mixing ? MIX_MS : 500}ms ease-in-out`,
            }}
          />
          {mixing && (
            // Kancanın olduğu bölge kendi ekseninde yatay olarak çevrilerek dönüyormuş gibi gösterilir.
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-[hook-spin_0.32s_linear_infinite] bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${workshopImage('mikser-hamur')})`, clipPath: HOOK_CLIP, transformOrigin: HOOK_AXIS }}
            />
          )}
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
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-md">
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
      <div className="relative mx-auto w-full max-w-md">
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
      <div className="relative mx-auto aspect-square w-full max-w-md">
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
      <div className="mx-auto w-full max-w-md animate-[float-in_0.6s_ease-out]">
        <PizzaPreview build={{ toppings }} baked doneness={result} />
      </div>
    )
  } else {
    // Fırının içi tam üstten: pizza taş tabanın ortasına konur.
    const inOven = ovenPhase === 'baking' || ovenPhase === 'unloading'
    stage = (
      <div className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-3xl shadow-2xl">
        <img src={workshopImage('firin-ic')} alt="Odun ateşli taş fırının içi" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ovenPhase === 'baking' ? 'animate-[glow_1.1s_ease-in-out_infinite] opacity-100' : 'opacity-0'}`}
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,140,50,0.55) 0%, rgba(194,65,45,0.25) 40%, transparent 70%)' }}
        />
        {(ovenPhase === 'loading' || inOven) && (
          <div
            className="absolute top-[22%] left-[22%] w-[56%]"
            style={
              ovenPhase === 'loading'
                ? { animation: 'slide-up-in 1.1s ease-out' }
                : ovenPhase === 'unloading'
                  ? { animation: `slide-down ${PEEL_OUT_MS}ms ease-in ${PEEL_IN_MS}ms forwards` }
                  : undefined
            }
          >
            {(ovenPhase === 'loading' || ovenPhase === 'unloading') && (
              <Peel
                style={
                  ovenPhase === 'loading'
                    ? { animation: 'slide-down 0.6s ease-in 0.9s forwards' }
                    : { animation: `peel-in ${PEEL_IN_MS}ms ease-out` }
                }
              />
            )}
            <div className="relative">
              <PizzaPreview build={{ toppings }} />
              {/* Pişme ilerledikçe pişmiş hali yavaş yavaş belirir. */}
              <div className="absolute inset-0" style={{ opacity: ovenPhase === 'unloading' ? 1 : bakeProgress }}>
                <PizzaPreview build={{ toppings }} baked doneness={result} />
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  const dialogIngredient = dialog ? (definitionsOf(dialog.section).find((d) => d.id === dialog.id) ?? null) : null
  const dialogCurrent = dialog ? (listOf(dialog.section).find((item) => item.ingredientId === dialog.id) ?? null) : null

  const ovenControls = step.id === 'firin' && ovenPhase !== 'done' && (
    <div className="mx-auto grid max-w-lg items-center gap-6 rounded-3xl border border-line bg-paper p-5 sm:grid-cols-[auto_1fr]">
      <KitchenTimer
        value={bake.minutes}
        onChange={(minutes) => setBake((current) => ({ ...current, minutes }))}
        remaining={ovenPhase === 'setup' ? null : bake.minutes * (1 - bakeProgress)}
      />
      <div className="space-y-3">
        <label htmlFor="oven-temperature" className="flex items-baseline justify-between font-semibold">
          Fırın sıcaklığı
          <span className="font-display text-2xl text-tomato">{bake.temperature} °C</span>
        </label>
        <input
          id="oven-temperature"
          type="range"
          min={BAKE_LIMITS.minTemperature}
          max={BAKE_LIMITS.maxTemperature}
          step={10}
          value={bake.temperature}
          disabled={ovenPhase !== 'setup'}
          onChange={(event) => setBake((current) => ({ ...current, temperature: Number(event.target.value) }))}
          className="h-3 w-full cursor-pointer appearance-none rounded-full accent-tomato disabled:cursor-not-allowed"
          style={{ background: 'linear-gradient(to right, #f6d365, #f59e0b, #c2412d, #7f1d1d)' }}
        />
        <div className="flex justify-between text-xs text-muted">
          <span>{BAKE_LIMITS.minTemperature} °C</span>
          <span>{BAKE_LIMITS.maxTemperature} °C</span>
        </div>
        <p className="text-sm text-muted">Zamanlayıcının ibresini çevirerek süreyi seç. Taş fırında pizza genellikle 250 °C'de 10-12 dakikada pişer.</p>
        <button type="button" className={`${primaryButton} w-full`} onClick={startBaking} disabled={ovenPhase !== 'setup'}>
          {ovenPhase === 'setup' ? 'Tamam, fırına ver' : 'Pişiyor...'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/atolye" className="text-sm font-medium text-muted hover:text-ink">
            ← Atölye
          </Link>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Pizza atölyesi</h1>
        </div>
        <button type="button" onClick={restart} className="text-sm font-semibold text-muted underline-offset-4 hover:text-tomato hover:underline">
          Baştan başla
        </button>
      </header>

      <ol className="grid grid-cols-4 gap-1 sm:gap-2" aria-label="Adımlar">
        {PIZZA_STEPS.map((item, index) => (
          <li
            key={item.id}
            aria-current={index === stepIndex ? 'step' : undefined}
            className={`rounded-full px-1 py-2 text-center text-xs font-semibold sm:text-sm ${
              index === stepIndex ? 'bg-tomato text-white' : index < stepIndex ? 'bg-basil/15 text-basil' : 'bg-line/60 text-muted'
            }`}
          >
            <span className="hidden sm:inline">{index + 1}. </span>
            {item.label}
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[15rem_1fr_17rem] lg:items-start">
        <div className="hidden min-w-0 lg:order-1 lg:block">{tray}</div>

        <section className="order-1 min-w-0 space-y-4 lg:order-2" aria-labelledby="step-title">
          <div>
            <h2 id="step-title" className="text-2xl font-bold">
              {ovenPhase === 'done' ? 'Pizzan hazır!' : step.title}
            </h2>
            <p className="mt-1 text-muted">{ovenPhase === 'done' ? 'Pizzana bir ad ver ve tariflerine kaydet.' : step.hint}</p>
          </div>

          {/* Telefonda tepsi, sürükleme mesafesi kısa olsun diye sahnenin hemen üstünde durur. */}
          {tray && <div className="lg:hidden">{tray}</div>}

          <div
            className="relative overflow-hidden rounded-[2rem] border border-line bg-cover bg-center p-4 sm:p-10"
            style={{ backgroundImage: `url(${workshopImage('sahne-tezgah')})`, backgroundColor: '#e9d6b9' }}
          >
            {stage}
          </div>

          <p aria-live="polite" className="min-h-6 text-center font-medium text-ink/80">
            {message}
          </p>

          {ovenControls}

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

          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            <button type="button" className={secondaryButton} onClick={() => goTo(stepIndex - 1)} disabled={stepIndex === 0 || busy || ovenPhase !== 'setup'}>
              ← Geri
            </button>
            {stepIndex < PIZZA_STEPS.length - 1 && (
              <div className="flex items-center gap-3">
                {!canContinue && <span className="hidden text-sm text-muted sm:inline">{continueHint}</span>}
                <button type="button" className={primaryButton} onClick={next} disabled={!canContinue || busy}>
                  {nextLabel}
                </button>
              </div>
            )}
          </div>
        </section>

        <div className="order-3 min-w-0 lg:sticky lg:top-24">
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
        </div>
      </div>

      <AmountDialog
        ingredient={dialogIngredient}
        initial={dialogCurrent ? { amount: dialogCurrent.amount, unit: dialogCurrent.unit } : null}
        editing={Boolean(dialogCurrent)}
        onConfirm={confirmAmount}
        onCancel={() => setDialog(null)}
      />
    </div>
  )
}
