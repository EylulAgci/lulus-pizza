import type { ReactNode } from 'react'

interface Props {
  number: string
  label: string
  children: ReactNode
  /** El yazısıyla vurgulanan son kelimeler. */
  accent: string
  /** Koyu zemin üstünde mi? */
  dark?: boolean
  center?: boolean
}

/** Bölüm başlığı: numara ve küçük etiket, altında kalın serif başlık ve el yazısıyla vurgu. */
export default function SectionTitle({ number, label, children, accent, dark = false, center = false }: Props) {
  return (
    <div className={center ? 'text-center' : ''}>
      <p className={`flex items-center gap-2 text-lg font-semibold ${center ? 'justify-center' : ''} ${dark ? 'text-flour/80' : 'text-forest/70'}`}>
        <span className={`font-hero text-3xl font-black ${dark ? 'text-saffron' : 'text-forest'}`}>{number}</span>
        <span aria-hidden="true" className={`h-5 w-px ${dark ? 'bg-flour/40' : 'bg-forest/30'}`} />
        {label}
      </p>
      <h2 className={`font-hero mt-2 text-4xl leading-tight font-black tracking-tight sm:text-5xl ${dark ? 'text-flour' : 'text-forest'}`}>
        {children}{' '}
        <span className={`font-script text-[1.15em] font-bold ${dark ? 'text-saffron' : 'text-chili'}`}>{accent}</span>
      </h2>
    </div>
  )
}
