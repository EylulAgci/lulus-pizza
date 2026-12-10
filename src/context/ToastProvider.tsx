import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext } from './toastContext'

/** Sayfanın altında birkaç saniye görünen kısa bildirimler. */
export default function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const showToast = useCallback((text: string) => {
    window.clearTimeout(timer.current)
    setMessage(text)
    timer.current = window.setTimeout(() => setMessage(null), 3000)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {message && (
          <div className="pointer-events-auto rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream shadow-lg">
            {message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
