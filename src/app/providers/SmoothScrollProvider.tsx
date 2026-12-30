import Lenis from 'lenis'
import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react'
import { SmoothScrollContext } from '@/app/providers/smoothScrollContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '@/lib/gsap'

interface SmoothScrollProviderProps {
  children: ReactNode
}

/**
 * Synchronizes Lenis smooth scrolling with GSAP's ticker and ScrollTrigger.
 * Automatically disables inertia when prefers-reduced-motion is active.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const reducedMotion = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current?.destroy()
      lenisRef.current = null
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    })

    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(updateLenis)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  const scrollTo = useCallback(
    (target: string | number | HTMLElement) => {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { duration: 1.1 })
        return
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' })
        return
      }

      const element =
        typeof target === 'string' ? document.querySelector(target) : target
      element?.scrollIntoView({ behavior: 'auto', block: 'start' })
    },
    [reducedMotion],
  )

  const value = useMemo(() => ({ scrollTo }), [scrollTo])

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  )
}
