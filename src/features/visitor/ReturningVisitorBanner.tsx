import { useEffect, useState } from 'react'
import { useSmoothScroll } from '@/app/providers/smoothScrollContext'
import {
  markWelcomeHandled,
  registerSessionVisit,
} from '@/features/visitor/visitTracker'
import { webShooterController } from '@/features/webShooter/controller'
import type { WebShooterSnapshot } from '@/features/webShooter/types'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Compact, privacy-safe returning visitor notification:
 * - Appears starting on the 3rd distinct browsing session.
 * - Never interrupts Game Mode or its introduction panel (postpones until exit).
 * - Respects prefers-reduced-motion and works smoothly on desktop & mobile.
 */
export function ReturningVisitorBanner() {
  const { scrollTo } = useSmoothScroll()
  const reducedMotion = useReducedMotion()
  const [readyToShow, setReadyToShow] = useState(false)
  const [entered, setEntered] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [gameBusy, setGameBusy] = useState<boolean>(() => {
    const snap = webShooterController.getSnapshot()
    return snap.active || snap.introOpen
  })

  useEffect(() => {
    const result = registerSessionVisit()
    if (!result.eligible) return

    const timer = window.setTimeout(() => {
      setReadyToShow(true)
    }, 1800)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const handleSnapshot = (snap: WebShooterSnapshot) => {
      setGameBusy(snap.active || snap.introOpen)
    }
    return webShooterController.subscribe(handleSnapshot)
  }, [])

  const shouldRender = readyToShow && !dismissed && !gameBusy

  useEffect(() => {
    if (!shouldRender) return
    markWelcomeHandled()
    const raf = window.requestAnimationFrame(() => {
      setEntered(true)
    })
    return () => window.cancelAnimationFrame(raf)
  }, [shouldRender])

  const handleDismiss = () => {
    markWelcomeHandled()
    setDismissed(true)
  }

  const handleConnect = () => {
    markWelcomeHandled()
    setDismissed(true)
    scrollTo('#contact')
  }

  if (!shouldRender) return null

  return (
    <aside
      aria-label="Welcome back notification"
      className={`fixed bottom-5 right-4 z-30 w-[min(22rem,calc(100vw-2rem))] sm:bottom-6 sm:right-6 ${
        reducedMotion
          ? ''
          : 'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
      } ${
        entered || reducedMotion
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <div className="surface-glass rounded-md border-starlight/22 bg-graphite/88 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-medium leading-snug tracking-[-0.015em] text-frost-white">
            Back again? Glad to see you.
          </h3>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss welcome back message"
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm font-mono text-xs text-silver-grey transition-colors hover:text-frost-white"
          >
            ✕
          </button>
        </div>

        <p className="mt-2 text-[0.84rem] leading-[1.58] text-silver-grey">
          You&apos;ve explored AETHRIX before. Have something in mind? Let&apos;s connect.
        </p>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={handleConnect}
            className="inline-flex min-h-[38px] items-center justify-center rounded-sm border border-frost-white bg-frost-white px-4 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-void transition-colors duration-150 hover:bg-starlight"
          >
            Get in touch
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex min-h-[38px] items-center justify-center px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey transition-colors hover:text-frost-white"
          >
            Dismiss
          </button>
        </div>
      </div>
    </aside>
  )
}
