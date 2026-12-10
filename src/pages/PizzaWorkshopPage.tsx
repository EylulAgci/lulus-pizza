import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import AmountDialog from '../components/workshop/AmountDialog'
import IngredientTray from '../components/workshop/IngredientTray'
import NotePaper, { type NoteSection } from '../components/workshop/NotePaper'
import PizzaPreview from '../components/workshop/PizzaPreview'
import { useToast } from '../context/toastContext'
import {
  DOUGH_INGREDIENTS,
  findTopping,
  PIZZA_STEPS,
  REQUIRED_DOUGH,
  REQUIRED_SAUCE,
  SAUCE_INGREDIENTS,
  spreadTopping,
  TOPPINGS,
  workshopImage,
} from '../data/pizzaWorkshop'
import type { AddedIngredient, PlacedTopping, WorkshopIngredient } from '../interfaces/workshop'
import { pizzaToRecipe } from '../services/pizzaRecipe'
import { createRecipe, newItemId } from '../services/recipeStorage'

type Point = { x: number; y: number } | null
type OvenState = 'idle' | 'baking' | 'done'

const BAKE_SECONDS = 5
const MIX_MS = 2600
const COOK_MS = 2600
const ROLL_MS = 1800
const POUR_MS = 1500
/** Malzemelerin bırakılabileceği daire (pizza çapına oranla yarıçap). */
const PIZZA_RADIUS = 0.45

/** Yandan görünen mikser kasesinin ve tencerenin ağzı: düşen malzemeler buraya iner (sahneye göre %). */
const MIXER_MOUTH = { left: 38, top: 38 }
const POT_MOUTH = { left: 33, top: 22 }

const isInside = (point: { x: number; y: number }, element: HTMLElement | null) => {
  if (!element) return false
  const rect = element.getBoundingClientRect()
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
}

const primaryButton =
  'rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:bg-tomato/40'
const secondaryButton = 'rounded-full border border-line bg-paper px-5 py-3 font-semibold transition hover:border-ink disabled:opacity-40'

const definitionsOf = (section: NoteSection) => (section === 'dough' ? DOUGH_INGREDIENTS : SAUCE_INGREDIENTS)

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
  /** Miksere/tencereye düşmekte olan malzemeler (yalnızca animasyon için). */
  const [drops, setDrops] = useState<{ key: string; image: string }[]>([])

  const [rolled, setRolled] = useState(false)
  const [rolling, setRolling] = useState(false)
  const [sauced, setSauced] = useState(false)
  const [pouring, setPouring] = useState(false)

  const [toppings, setToppings] = useState<PlacedTopping[]>([])

  const [oven, setOven] = useState<OvenState>('idle')
  const [secondsLeft, setSecondsLeft] = useState(BAKE_SECONDS)
  const [title, setTitle] = useState('Benim Pizzam')
  const [servings, setServings] = useState(2)

  const dropZone = useRef<HTMLDivElement>(null)
  const pizzaRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const step = PIZZA_STEPS[stepIndex]
  const busy = mixing || cooking || rolling || pouring || oven === 'baking'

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
    setMessage(`${definition.name} ${section === 'dough' ? 'miksere' : 'tencereye'} eklendi.`)
    const key = newItemId()
    setDrops((list) => [...list, { key, image: definition.image }])
    later(() => setDrops((list) => list.filter((drop) => drop.key !== key)), 900)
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
      setPouring(true)
      setMessage('Sos hamura dökülüyor...')
    }, ROLL_MS)
    later(() => {
      setPouring(false)
      setSauced(true)
      setMessage('Hamur hazır. Malzemeleri pizzanın üstüne getir.')
    }, ROLL_MS + POUR_MS)
  }

  // ---- Malzemeler: her malzeme bütün pizzaya bir katman olarak serpilir ----

  function addTopping(toppingId: string, point: Point) {
    const topping = findTopping(toppingId)
    if (!topping) return
    const exists = toppings.some((piece) => piece.toppingId === toppingId)
    if (point) {
      const rect = pizzaRef.current?.getBoundingClientRect()
      if (!rect) return
      const x = (point.x - rect.left) / rect.width
      const y = (point.y - rect.top) / rect.height
      if (Math.hypot(x - 0.5, y - 0.5) > PIZZA_RADIUS) {
        setMessage(`${topping.name} pizzanın dışına düştü. Elini pizzanın üstüne getirip bırak.`)
        return
      }
      if (exists) {
        setMessage(`Pizzada zaten ${topping.name.toLocaleLowerCase('tr')} var.`)
        return
      }
    } else if (exists) {
      // Dokunuşla açılıp kapanır: ikinci dokunuş katmanı kaldırır.
      setToppings((list) => list.filter((piece) => piece.toppingId !== toppingId))
      setMessage(`${topping.name} kaldırıldı.`)
      return
    }
    setToppings((list) => [...list, ...spreadTopping(topping, newItemId)])
    setMessage(`${topping.name} pizzaya serpildi.`)
  }

  // ---- Fırın ----

  function bake() {
    setOven('baking')
    setSecondsLeft(BAKE_SECONDS)
    setMessage('Pizza fırında...')
    for (let second = 1; second <= BAKE_SECONDS; second++) {
      later(() => setSecondsLeft(BAKE_SECONDS - second), second * 1000)
    }
    later(() => {
      setOven('done')
      setMessage('Afiyet olsun! Pizzan pişti.')
    }, BAKE_SECONDS * 1000 + 200)
  }

  function save() {
    const name = title.trim()
    if (!name) {
      setMessage('Pizzana bir ad ver.')
      return
    }
    const recipe = createRecipe(pizzaToRecipe({ title: name.slice(0, 80), servings, dough, sauce, toppings }))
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
    setDrops([])
    setRolled(false)
    setRolling(false)
    setSauced(false)
    setPouring(false)
    setToppings([])
    setOven('idle')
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
    goTo(stepIndex + 1)
  }

  const nextLabel =
    step.id === 'hamur' && !doughMixed ? 'Mikseri çalıştır →' : step.id === 'sos' && !sauceCooked ? 'Sosu pişir →' : 'Sonraki adım →'
  const canContinue = [dough.length > 0, sauce.length > 0, toppings.length > 0, false][stepIndex]
  const continueHint = ['Önce miksere malzeme ekle.', 'Önce tencereye malzeme ekle.', 'Devam etmek için en az bir malzeme serp.', ''][stepIndex]

  const done = [
    doughMixed && 'Hamur mikserde yoğruldu',
    sauceCooked && 'Sos ocakta pişirildi',
    rolled && 'Hamur merdaneyle açıldı',
    sauced && 'Sos hamura sürüldü',
    oven === 'done' && 'Pizza fırında pişti',
  ].filter((text): text is string => Boolean(text))

  // ---- Görünüm ----

  const fallingDrops = (mouth: { left: number; top: number }) =>
    drops.map((drop) => (
      <img
        key={drop.key}
        src={workshopImage(drop.image)}
        alt=""
        className="pointer-events-none absolute w-[18%] animate-[fall-in_0.9s_ease-in_forwards] drop-shadow-lg"
        style={{ left: `${mouth.left}%`, top: `${mouth.top}%` }}
      />
    ))

  let stage: ReactNode
  let tray: ReactNode = null
  let actions: ReactNode = null

  if (step.id === 'hamur') {
    stage = (
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-md">
        <div className={`absolute inset-0 ${mixing ? 'animate-[mixer-run_0.09s_linear_infinite]' : ''}`}>
          <img
            src={workshopImage(doughMixed ? 'mikser-hamur' : 'mikser-bos')}
            alt={doughMixed ? 'Hamuru yoğurmuş mikser' : 'Stand mikser'}
            draggable={false}
            className="h-full w-full select-none object-contain drop-shadow-xl"
          />
        </div>
        {mixing && (
          <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-ink/75 px-3 py-1 text-sm font-semibold text-cream">
            <span className="h-2 w-2 animate-pulse rounded-full bg-basil" />
            Çalışıyor
          </span>
        )}
        {fallingDrops(MIXER_MOUTH)}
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
    stage = (
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-md">
        <img
          src={workshopImage(sauceCooked ? 'ocak-sos' : 'ocak-bos')}
          alt={sauceCooked ? 'Ocakta pişmiş domates sosu' : 'Ocakta boş sos tenceresi'}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-xl"
        />
        {(cooking || sauceCooked) &&
          [0, 1, 2].map((index) => (
            <span
              key={index}
              aria-hidden="true"
              className="absolute h-10 w-10 rounded-full bg-white/70 blur-md"
              style={{
                left: `${POT_MOUTH.left - 8 + index * 8}%`,
                top: `${POT_MOUTH.top - 14}%`,
                animation: `steam 2.2s ease-out ${index * 0.6}s infinite`,
              }}
            />
          ))}
        {cooking && (
          <div className="pointer-events-none absolute h-[40%] w-[40%]" style={{ left: `${POT_MOUTH.left - 13}%`, top: `${POT_MOUTH.top - 24}%` }}>
            <img src={workshopImage('kasik')} alt="" className="h-full w-full animate-[spoon-stir_0.8s_ease-in-out_infinite] object-contain drop-shadow-lg" />
          </div>
        )}
        {fallingDrops(POT_MOUTH)}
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
      <div ref={pizzaRef} className="mx-auto w-full max-w-md">
        <PizzaPreview build={{ toppings }} />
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
          className={`absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-[1200ms] ${pouring ? 'opacity-100' : 'opacity-0'}`}
        />
        {!rolled && (
          <img
            src={workshopImage('merdane')}
            alt=""
            draggable={false}
            className={`pointer-events-none absolute top-1/2 left-1/2 w-[95%] select-none drop-shadow-xl ${rolling ? 'animate-[roll_0.9s_ease-in-out_2]' : '-translate-x-1/2 -translate-y-[84%]'}`}
          />
        )}
        {pouring && (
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
        selected={[...new Set(toppings.map((piece) => piece.toppingId))]}
        disabled={!sauced}
        ghost={(item) => <HandGhost image={item.image} />}
        onAdd={addTopping}
      />
    )
    actions = sauced ? (
      <button type="button" className={secondaryButton} onClick={() => setToppings([])} disabled={toppings.length === 0}>
        Hepsini kaldır
      </button>
    ) : null
  } else {
    stage =
      oven === 'done' ? (
        <div className="mx-auto w-full max-w-md animate-[float-in_0.6s_ease-out]">
          <PizzaPreview build={{ toppings }} baked />
        </div>
      ) : (
        <div className="relative mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden rounded-[2.5rem] border-[14px] border-stone-700 bg-stone-900 shadow-2xl">
          <div
            className={`absolute inset-0 transition-opacity duration-700 ${oven === 'baking' ? 'animate-[glow_1.2s_ease-in-out_infinite] opacity-100' : 'opacity-30'}`}
            style={{ background: 'radial-gradient(ellipse at 50% 90%, #ff8a3d 0%, #c2412d 35%, #2b1a14 75%)' }}
          />
          <div className={`absolute inset-x-[18%] bottom-[8%] ${oven === 'baking' ? 'animate-[slide-in-oven_0.8s_ease-out]' : ''}`}>
            <PizzaPreview build={{ toppings }} className={oven === 'baking' ? 'brightness-90' : ''} />
          </div>
          {oven === 'baking' && (
            <p aria-live="polite" className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-1 font-display text-2xl font-bold text-orange-200">
              {secondsLeft} sn
            </p>
          )}
        </div>
      )
    actions =
      oven === 'done' ? null : (
        <button type="button" className={primaryButton} onClick={bake} disabled={oven === 'baking'}>
          {oven === 'baking' ? 'Pişiyor...' : 'Fırına ver'}
        </button>
      )
  }

  const dialogIngredient = dialog ? (definitionsOf(dialog.section).find((d) => d.id === dialog.id) ?? null) : null
  const dialogCurrent = dialog ? (listOf(dialog.section).find((item) => item.ingredientId === dialog.id) ?? null) : null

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
              {oven === 'done' ? 'Afiyet olsun!' : step.title}
            </h2>
            <p className="mt-1 text-muted">{oven === 'done' ? 'Pizzana bir ad ver ve tariflerine kaydet.' : step.hint}</p>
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

          {actions && <div className="flex flex-wrap justify-center gap-3">{actions}</div>}

          {oven === 'done' && (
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
            <button type="button" className={secondaryButton} onClick={() => goTo(stepIndex - 1)} disabled={stepIndex === 0 || busy || oven !== 'idle'}>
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
            editable={step.id === 'hamur' && !doughMixed && !mixing ? 'dough' : step.id === 'sos' && !sauceCooked && !cooking ? 'sauce' : step.id === 'malzeme' && sauced ? 'toppings' : null}
            onEdit={(section, id) => setDialog({ section, id })}
            onRemove={removeIngredient}
            onRemoveTopping={(toppingId) => setToppings((list) => list.filter((piece) => piece.toppingId !== toppingId))}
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
