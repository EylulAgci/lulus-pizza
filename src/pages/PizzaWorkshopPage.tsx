import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import IngredientTray from '../components/workshop/IngredientTray'
import NotePaper, { type NoteSection } from '../components/workshop/NotePaper'
import PizzaPreview from '../components/workshop/PizzaPreview'
import { useToast } from '../context/toastContext'
import {
  DOUGH_INGREDIENTS,
  findTopping,
  MAX_TOPPINGS,
  PIZZA_STEPS,
  REQUIRED_DOUGH,
  REQUIRED_SAUCE,
  SAUCE_INGREDIENTS,
  TOPPINGS,
  workshopImage,
} from '../data/pizzaWorkshop'
import type { AddedIngredient, PlacedTopping, WorkshopIngredient } from '../interfaces/workshop'
import { pizzaToRecipe } from '../services/pizzaRecipe'
import { createRecipe, newItemId } from '../services/recipeStorage'

type Point = { x: number; y: number } | null
type OvenState = 'idle' | 'baking' | 'done'

const BAKE_SECONDS = 5
/** Malzemelerin bırakılabileceği daire (pizza çapına oranla yarıçap). */
const PIZZA_RADIUS = 0.42

/** Kasedeki/tenceredeki malzemelerin sabit konumları (eklenme sırasına göre). */
const BOWL_SPOTS = [
  [38, 40],
  [60, 36],
  [50, 58],
  [34, 60],
  [64, 60],
  [48, 30],
]
/** Tencerenin gövdesi solda, sapı sağda; malzemeler gövdenin içine düşer. */
const POT_SPOTS = [
  [30, 44],
  [40, 54],
  [24, 57],
  [37, 40],
  [20, 46],
  [31, 62],
]

const isInside = (point: { x: number; y: number }, element: HTMLElement | null) => {
  if (!element) return false
  const rect = element.getBoundingClientRect()
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
}

const primaryButton =
  'rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:bg-tomato/40'
const secondaryButton = 'rounded-full border border-line bg-paper px-5 py-3 font-semibold transition hover:border-ink disabled:opacity-40'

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
  const [stirring, setStirring] = useState(false)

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
  const busy = mixing || stirring || rolling || pouring || oven === 'baking'

  // Sayfadan çıkılırsa bekleyen animasyon zamanlayıcıları temizlenir.
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  // ---- Hamur ve sos: kaseye / tencereye ekleme ----

  function addTo(list: AddedIngredient[], definitions: WorkshopIngredient[], id: string): AddedIngredient[] {
    const definition = definitions.find((d) => d.id === id)
    if (!definition) return list
    const existing = list.find((item) => item.ingredientId === id)
    if (existing) return list.map((item) => (item.ingredientId === id ? { ...item, amount: item.amount + definition.step } : item))
    return [...list, { ingredientId: id, amount: definition.amount }]
  }

  function handleContainerAdd(section: NoteSection, id: string, point: Point) {
    const target = section === 'dough' ? 'kaseye' : 'tencereye'
    if (point && !isInside(point, dropZone.current)) {
      setMessage(`Malzemeyi ${target} bırakmalısın.`)
      return
    }
    const definitions = section === 'dough' ? DOUGH_INGREDIENTS : SAUCE_INGREDIENTS
    const name = definitions.find((d) => d.id === id)?.name ?? ''
    if (section === 'dough') setDough((list) => addTo(list, definitions, id))
    else setSauce((list) => addTo(list, definitions, id))
    setMessage(`${name} ${target} eklendi.`)
  }

  function changeAmount(section: NoteSection, id: string, direction: 1 | -1) {
    const definitions = section === 'dough' ? DOUGH_INGREDIENTS : SAUCE_INGREDIENTS
    const definition = definitions.find((d) => d.id === id)
    if (!definition) return
    const update = (list: AddedIngredient[]) =>
      list.map((item) =>
        item.ingredientId === id ? { ...item, amount: Math.max(definition.step, item.amount + direction * definition.step) } : item,
      )
    if (section === 'dough') setDough(update)
    else setSauce(update)
  }

  function removeIngredient(section: NoteSection, id: string) {
    const remove = (list: AddedIngredient[]) => list.filter((item) => item.ingredientId !== id)
    if (section === 'dough') setDough(remove)
    else setSauce(remove)
  }

  function missing(list: AddedIngredient[], required: string[], definitions: WorkshopIngredient[]) {
    return required.filter((id) => !list.some((item) => item.ingredientId === id)).map((id) => definitions.find((d) => d.id === id)?.name ?? id)
  }

  function mixDough() {
    const lacking = missing(dough, REQUIRED_DOUGH, DOUGH_INGREDIENTS)
    if (lacking.length) {
      setMessage(`Hamur için önce şunları ekle: ${lacking.join(', ')}.`)
      return
    }
    setMixing(true)
    setMessage('Hamur yoğruluyor...')
    later(() => {
      setMixing(false)
      setDoughMixed(true)
      setMessage('Hamur hazır. Sıradaki adıma geçebilirsin.')
    }, 1400)
  }

  function stirSauce() {
    const lacking = missing(sauce, REQUIRED_SAUCE, SAUCE_INGREDIENTS)
    if (lacking.length) {
      setMessage(`Sos için önce şunu ekle: ${lacking.join(', ')}.`)
      return
    }
    setStirring(true)
    setMessage('Sos karıştırılıyor...')
    later(() => {
      setStirring(false)
      setSauceCooked(true)
      setMessage('Sos pişti. Şimdi hamuru açalım.')
    }, 1800)
  }

  // ---- Açma ----

  function rollDough() {
    setRolling(true)
    setMessage('Hamur merdaneyle açılıyor...')
    later(() => {
      setRolling(false)
      setRolled(true)
      setMessage('Hamur açıldı. Şimdi sosu dökelim.')
    }, 1800)
  }

  function pourSauce() {
    setPouring(true)
    setMessage('Sos dökülüyor...')
    later(() => {
      setPouring(false)
      setSauced(true)
      setMessage('Hamur hazır. Sırada malzemeler var.')
    }, 1500)
  }

  // ---- Malzemeler ----

  function addTopping(toppingId: string, point: Point) {
    const topping = findTopping(toppingId)
    if (!topping) return
    if (toppings.length >= MAX_TOPPINGS) {
      setMessage(`Pizzaya en fazla ${MAX_TOPPINGS} parça sığar.`)
      return
    }
    let x: number
    let y: number
    if (point) {
      const rect = pizzaRef.current?.getBoundingClientRect()
      if (!rect) return
      x = (point.x - rect.left) / rect.width
      y = (point.y - rect.top) / rect.height
      if (Math.hypot(x - 0.5, y - 0.5) > PIZZA_RADIUS) {
        setMessage(`${topping.name} pizzanın dışına düştü. Hamurun üstüne bırakmalısın.`)
        return
      }
    } else {
      // Dokunarak eklenince pizzanın içinde rastgele bir yere konur (merkeze yığılmasın diye karekök).
      const angle = Math.random() * Math.PI * 2
      const distance = Math.sqrt(Math.random()) * (PIZZA_RADIUS - 0.06)
      x = 0.5 + Math.cos(angle) * distance
      y = 0.5 + Math.sin(angle) * distance
    }
    setToppings((list) => [...list, { id: newItemId(), toppingId, x, y, rotation: Math.round(Math.random() * 360) }])
    setMessage(`${topping.name} eklendi.`)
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
    setSauce([])
    setSauceCooked(false)
    setRolled(false)
    setSauced(false)
    setToppings([])
    setOven('idle')
    setMessage('')
    setMixing(false)
    setStirring(false)
    setRolling(false)
    setPouring(false)
  }

  // ---- Adım geçişleri ----

  const canContinue = [doughMixed, sauceCooked, sauced, toppings.length > 0, false][stepIndex]
  const continueHint = [
    'Devam etmek için hamuru karıştır.',
    'Devam etmek için sosu karıştır.',
    'Devam etmek için hamuru aç ve sosu dök.',
    'Devam etmek için en az bir malzeme ekle.',
    '',
  ][stepIndex]

  function goTo(index: number) {
    setStepIndex(index)
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const done = [
    doughMixed && 'Hamur yoğruldu',
    sauceCooked && 'Sos pişirildi',
    rolled && 'Hamur merdaneyle açıldı',
    sauced && 'Sos hamura sürüldü',
    oven === 'done' && 'Pizza fırında pişti',
  ].filter((text): text is string => Boolean(text))

  // ---- Görünüm ----

  const floating = (items: AddedIngredient[], definitions: WorkshopIngredient[], spots = BOWL_SPOTS, width = '22%') =>
    items.map((item, index) => {
      const definition = definitions.find((d) => d.id === item.ingredientId)
      const [left, top] = spots[index % spots.length]
      return definition ? (
        <img
          key={item.ingredientId}
          src={workshopImage(definition.image)}
          alt=""
          draggable={false}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 animate-[float-in_0.35s_ease-out] select-none drop-shadow"
          style={{ left: `${left}%`, top: `${top}%`, width }}
        />
      ) : null
    })

  let stage: ReactNode
  let tray: ReactNode = null
  let actions: ReactNode = null

  if (step.id === 'hamur') {
    stage = (
      <div ref={dropZone} className={`relative mx-auto aspect-square w-full max-w-md ${mixing ? 'animate-[wobble_0.7s_ease-in-out_2]' : ''}`}>
        <img
          src={workshopImage(doughMixed ? 'kase-hamur' : 'bos-kase')}
          alt={doughMixed ? 'Kasede yoğrulmuş hamur' : 'Boş karıştırma kasesi'}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-500"
        />
        {!doughMixed && floating(dough, DOUGH_INGREDIENTS)}
      </div>
    )
    tray = <IngredientTray title="Hamur malzemeleri" items={DOUGH_INGREDIENTS} disabled={doughMixed || mixing} onAdd={(id, point) => handleContainerAdd('dough', id, point)} />
    actions = (
      <button type="button" className={primaryButton} onClick={mixDough} disabled={doughMixed || mixing || dough.length === 0}>
        {doughMixed ? 'Hamur yoğruldu' : 'Karıştır'}
      </button>
    )
  } else if (step.id === 'sos') {
    stage = (
      <div ref={dropZone} className="relative mx-auto aspect-square w-full max-w-md">
        <img
          src={workshopImage(sauceCooked ? 'tencere-sos' : 'bos-tencere')}
          alt={sauceCooked ? 'Tencerede pişmiş domates sosu' : 'Boş sos tenceresi'}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />
        {!sauceCooked && !stirring && floating(sauce, SAUCE_INGREDIENTS, POT_SPOTS, '17%')}
        {stirring && (
          <div className="pointer-events-none absolute top-[24%] left-[2%] h-[52%] w-[52%] animate-[stir_1.8s_ease-in-out]">
            <img src={workshopImage('kasik')} alt="" className="h-full w-full -rotate-45 object-contain drop-shadow-lg" />
          </div>
        )}
      </div>
    )
    tray = <IngredientTray title="Sos malzemeleri" items={SAUCE_INGREDIENTS} disabled={sauceCooked || stirring} onAdd={(id, point) => handleContainerAdd('sauce', id, point)} />
    actions = (
      <button type="button" className={primaryButton} onClick={stirSauce} disabled={sauceCooked || stirring || sauce.length === 0}>
        {sauceCooked ? 'Sos pişti' : 'Kaşıkla karıştır'}
      </button>
    )
  } else if (step.id === 'acma') {
    stage = (
      <div className="relative mx-auto aspect-square w-full max-w-md">
        <img
          src={workshopImage('acik-hamur')}
          alt="Açılmış pizza hamuru"
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none object-contain transition-all duration-[1600ms] ease-out ${rolled || rolling ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
        />
        <img
          src={workshopImage('hamur-top')}
          alt={rolled ? '' : 'Hamur topu'}
          draggable={false}
          className={`absolute inset-0 m-auto h-[45%] w-[45%] select-none object-contain transition-all duration-[1600ms] ease-out ${rolled || rolling ? 'scale-[2] opacity-0' : 'opacity-100'}`}
        />
        <img
          src={workshopImage('soslu-hamur')}
          alt={sauced ? 'Soslu pizza hamuru' : ''}
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-[1200ms] ${sauced || pouring ? 'opacity-100' : 'opacity-0'}`}
        />
        {!rolled && (
          <img
            src={workshopImage('merdane')}
            alt="Merdane"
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
    actions = (
      <>
        <button type="button" className={primaryButton} onClick={rollDough} disabled={rolled || rolling}>
          {rolled ? 'Hamur açıldı' : 'Merdaneyle aç'}
        </button>
        <button type="button" className={primaryButton} onClick={pourSauce} disabled={!rolled || sauced || pouring}>
          {sauced ? 'Sos döküldü' : 'Sosu dök'}
        </button>
      </>
    )
  } else if (step.id === 'malzeme') {
    stage = (
      <div ref={pizzaRef} className="mx-auto w-full max-w-md">
        <PizzaPreview build={{ toppings }} onRemove={(id) => setToppings((list) => list.filter((piece) => piece.id !== id))} />
      </div>
    )
    tray = <IngredientTray title="Malzemeler" items={TOPPINGS} onAdd={addTopping} />
    actions = (
      <button type="button" className={secondaryButton} onClick={() => setToppings([])} disabled={toppings.length === 0}>
        Hepsini kaldır
      </button>
    )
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

      <ol className="grid grid-cols-5 gap-1 sm:gap-2" aria-label="Adımlar">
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
                <button type="button" className={primaryButton} onClick={() => goTo(stepIndex + 1)} disabled={!canContinue || busy}>
                  Sonraki adım →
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
            editable={step.id === 'hamur' && !doughMixed ? 'dough' : step.id === 'sos' && !sauceCooked ? 'sauce' : step.id === 'malzeme' ? 'toppings' : null}
            onChangeAmount={changeAmount}
            onRemove={removeIngredient}
            onRemoveTopping={(toppingId) => setToppings((list) => list.filter((piece) => piece.toppingId !== toppingId))}
          />
        </div>
      </div>
    </div>
  )
}
