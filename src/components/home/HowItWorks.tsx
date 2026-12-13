import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { PRESETS, workshopImage } from '../../data/pizzaWorkshop'
import Plate from './Plate'
import SectionTitle from './SectionTitle'

const STEP_MS = 2600
/** Tahta bir adım ilerlerken kendi çevresinde bu kadar döner (çevresi kadar yol alan bir tekerlek gibi). */
const ROLL_DEG = 160
const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {path}
  </svg>
)

const STEPS = [
  { title: 'Sen seç', text: 'Hamuru, sosu ve malzemeleri adım adım seç. Fiyatı anında gör.', icon: icon(<path d="M4 7c5-3 11-3 16 0L12 21z M9 9.5h.01 M14 11h.01" />) },
  { title: 'Biz hazırlayalım', text: 'Hamuru açar, malzemeleri serperiz. Taş fırın hep sıcak.', icon: icon(<path d="M6 13h12M7 13c0-3 2-6 5-6s5 3 5 6v5H7z M10 4l1 2M14 4l-1 2" />) },
  { title: 'Sen afiyetle ye', text: 'Kırk dakikada kapında. Tek yapman gereken dilimlemek.', icon: icon(<path d="M5 15h14M6 15a6 6 0 0 1 12 0M12 7V5M3 18h18" />) },
]

/** Bir tabak çizgi üzerinde adımdan adıma kayar; tabakta önce hiçbir şey yoktur, sonra hamur, sonunda pişmiş pizza. */
export default function HowItWorks() {
  // Hiç başa dönmeyen sayaç: adım = sayaç % 3, tur = sayaç / 3. Her turda yeni bir tahta soldan girer,
  // bir önceki turun tahtası (pişmiş pizza) sağdan çıkar; böylece tahta hiçbir zaman geri kaymaz.
  const [tick, setTick] = useState(0)
  const step = tick % STEPS.length
  const cycle = Math.floor(tick / STEPS.length)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => setTick((current) => current + 1), STEP_MS)
    return () => window.clearTimeout(id)
  }, [tick])

  const pizza = PRESETS[2]
  const rollClass = 'h-full w-full transition-transform duration-700 ease-[cubic-bezier(.6,.05,.25,1)]'
  const boardClass = 'absolute bottom-0 aspect-square w-[34%] -translate-x-1/2 transition-[left,opacity] duration-700 ease-[cubic-bezier(.6,.05,.25,1)] sm:w-[24%]'
  return (
    <section id="nasil-calisir" aria-labelledby="how-title" className="scroll-mt-4 overflow-hidden bg-wheat px-4 py-16 sm:px-8 lg:px-[6vw]">
      <div id="how-title">
        <SectionTitle number="02" label="Nasıl çalışır" accent="Sıfır stres." center>
          Üç adım.
        </SectionTitle>
      </div>

      <div className="relative mx-auto mt-10 h-48 max-w-5xl sm:h-64">
        {/* Bir önceki turun tahtası sağdan çıkıp kaybolur. */}
        {cycle > 0 && (
          <div key={cycle - 1} className={boardClass} style={{ left: '125%', opacity: 0 }} aria-hidden="true">
            <div className={rollClass} style={{ transform: `rotate(${STEPS.length * ROLL_DEG}deg)` }}>
              <Plate photo={pizza.photo} className="h-full w-full" />
            </div>
          </div>
        )}
        <div key={cycle} className={boardClass} style={{ left: `${[16.67, 50, 83.33][step]}%` }}>
          {/* Dış katman yuvarlanarak girişi, iç katman adımlar arasındaki dönüşü yapar. */}
          <div className="h-full w-full animate-[board-enter_0.8s_cubic-bezier(.6,.05,.25,1)]">
            <div className={rollClass} style={{ transform: `rotate(${step * ROLL_DEG}deg)` }}>
            {step === 2 ? (
              <Plate photo={pizza.photo} className="h-full w-full animate-[float-in_0.5s_ease-out]" />
            ) : (
              // Boş tahta; ikinci adımda üstünde açılmış hamur ve malzemeler durur.
              <Plate className="h-full w-full">
                {step === 1 && (
                  <>
                    <img src={workshopImage('acik-hamur')} loading="lazy" decoding="async" alt="" className="absolute inset-[9%] h-[82%] w-[82%] animate-[float-in_0.5s_ease-out] object-contain" />
                    {['mozzarella', 'biber', 'domates-dilim', 'misir'].map((name, index) => (
                      <img
                        key={name}
                        src={workshopImage(name)}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        className="absolute h-[26%] w-[26%] animate-[float-in_0.6s_ease-out] object-contain drop-shadow"
                        style={{ left: `${[18, 54, 22, 52][index]}%`, top: `${[20, 18, 52, 54][index]}%`, animationDelay: `${index * 90}ms` }}
                      />
                    ))}
                  </>
                )}
              </Plate>
            )}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-6 h-0.5 max-w-5xl bg-forest/80" />

      <ol className="mx-auto mt-6 grid max-w-5xl grid-cols-3 gap-3 text-center">
        {STEPS.map((item, index) => (
          <li key={item.title}>
            <button
              type="button"
              onClick={() => setTick(cycle * STEPS.length + index)}
              aria-current={step === index ? 'step' : undefined}
              className={`flex w-full flex-col items-center gap-1 rounded-2xl p-2 text-forest transition ${step === index ? 'opacity-100' : 'opacity-45 hover:opacity-75'}`}
            >
              {item.icon}
              <span className="text-base font-semibold">0{index + 1}</span>
              <span className="font-hero text-xl font-black sm:text-3xl">{item.title}</span>
              <span className="hidden max-w-[19rem] text-lg sm:block">{item.text}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex justify-center">
        <Link to="/siparis/olustur" className="rounded-full bg-chili px-10 py-4 text-xl font-bold text-flour shadow-lg transition hover:-translate-y-0.5 hover:brightness-110">
          Hemen dene
        </Link>
      </div>
    </section>
  )
}
