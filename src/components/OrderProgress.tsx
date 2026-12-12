import type { ReactNode } from 'react'
import type { OrderStatus } from '../interfaces/order'
import { STATUS_LABELS } from '../services/orderStorage'

const STEPS: OrderStatus[] = ['hazirlaniyor', 'yolda', 'teslim-edildi']

/** Çizgi çizim tarzı simgeler; sıradaki aşamanın simgesi hareket eder. */
function StatusIcon({ status, active }: { status: OrderStatus; active: boolean }) {
  const svg = (children: ReactNode) => (
    <svg viewBox="0 0 96 64" className="h-16 w-24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
  if (status === 'hazirlaniyor') {
    // Tezgahta açılan hamur, üstünde ileri geri giden merdane.
    return svg(
      <>
        <path d="M8 56h80" />
        <path d="M20 54c4-7 52-7 56 0" />
        <path d="M30 50c6-2 30-2 36 0" strokeDasharray="2 5" />
        <g className={active ? 'animate-[pin-roll_1.4s_ease-in-out_infinite]' : ''}>
          <rect x="30" y="32" width="36" height="11" rx="5.5" />
          <path d="M30 37.5h-9M66 37.5h9" strokeWidth="3.4" />
          <path d="M40 34.5v6M48 34.5v6M56 34.5v6" strokeWidth="1.4" />
        </g>
        {active && <path d="M18 24l-4-4M78 24l4-4M48 20v-6" className="animate-[flour-puff_1.4s_ease-in-out_infinite]" />}
      </>,
    )
  }
  if (status === 'yolda') {
    // Kurye motoru; yolda gidiyormuş gibi hafifçe titrer, arkasında hız çizgileri akar.
    return svg(
      <>
        {active && (
          <g className="animate-[speed-lines_0.6s_linear_infinite]" strokeWidth="2">
            <path d="M4 30h12M2 40h10M6 50h8" strokeDasharray="6 4" />
          </g>
        )}
        <g className={active ? 'animate-[ride-shake_0.18s_linear_infinite]' : ''}>
          <circle cx="30" cy="50" r="8" />
          <circle cx="74" cy="50" r="8" />
          <path d="M30 50h14l6-12h16l8 12" />
          <path d="M44 38h-14v-6h16" />
          <rect x="22" y="20" width="18" height="12" rx="2" />
          <path d="M26 26h10" strokeWidth="1.6" />
          <path d="M66 38l-4-14h7" />
          <circle cx="52" cy="14" r="5" />
          <path d="M52 19l-2 12h10l4 7" />
          <path d="M51 23l10 1" />
        </g>
        <path d="M14 60h76" strokeDasharray="8 6" className={active ? 'animate-[speed-lines_0.6s_linear_infinite]' : ''} />
      </>,
    )
  }
  // Teslim edildi: kapı aralanır, önünde paspas.
  return svg(
    <>
      <path d="M30 58V8h36v50" />
      <path d="M22 58h52" />
      <g className={active ? 'animate-[door-open_2.4s_ease-in-out_infinite]' : ''} style={{ transformOrigin: '34px 33px', transformBox: 'view-box' }}>
        <path d="M34 56V12h28v44z" />
        <circle cx="57" cy="35" r="1.8" fill="currentColor" />
        <path d="M39 18h18v12H39z" strokeWidth="1.6" />
      </g>
      <path d="M36 62h24" strokeWidth="3" />
    </>,
  )
}

/** Siparişin durumu: hazırlanıyor → yolda → teslim edildi; her aşamanın çizgisel bir simgesi vardır. */
export default function OrderProgress({ status }: { status: OrderStatus }) {
  const reachedIndex = STEPS.indexOf(status)
  return (
    <ol aria-label="Sipariş durumu" className="flex items-end">
      {STEPS.map((key, index) => {
        const reached = reachedIndex >= index
        const current = key === status
        return (
          <li key={key} aria-current={current ? 'step' : undefined} className={`flex items-end ${index > 0 ? 'flex-1' : ''}`}>
            {index > 0 && <span aria-hidden="true" className={`mx-2 mb-3.5 h-0 flex-1 border-t-[3px] border-dashed ${reached ? 'border-basil' : 'border-ink/20'}`} />}
            <span className="flex flex-col items-center gap-1">
              <span className={current ? 'text-tomato' : reached ? 'text-basil' : 'text-ink/25'}>
                <StatusIcon status={key} active={current} />
              </span>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${reached ? STATUS_LABELS[key].badge : 'bg-line/60 text-muted'}`}>
                {STATUS_LABELS[key].label}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
