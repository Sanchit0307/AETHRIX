import { useLayoutEffect, useRef } from 'react'
import { useSmoothScroll } from '@/app/providers/smoothScrollContext'
import {
  experienceState,
  resetExperienceStateForEntrance,
  resetExperienceStateForImmediateReveal,
} from '@/canvas/state/experienceState'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'

export function HomeSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollTo } = useSmoothScroll()
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope) return
    const navEl = document.querySelector<HTMLElement>('[data-hero-nav]')

    if (reducedMotion) {
      resetExperienceStateForImmediateReveal(false)
      gsap.set('[data-hero-veil]', { autoAlpha: 0 })
      gsap.set('[data-hero-line]', { yPercent: 0, autoAlpha: 1 })
      gsap.set('[data-hero-sub], [data-hero-scroll]', { y: 0, autoAlpha: 1 })
      if (navEl) gsap.set(navEl, { y: 0, autoAlpha: 1 })
      return
    }

    resetExperienceStateForEntrance()

    const ctx = gsap.context(() => {
      gsap.set('[data-hero-veil]', { autoAlpha: 1 })
      gsap.set('[data-hero-line]', { yPercent: 108, autoAlpha: 0 })
      gsap.set('[data-hero-sub]', { y: 18, autoAlpha: 0 })
      gsap.set('[data-hero-scroll]', { y: 14, autoAlpha: 0 })
      if (navEl) gsap.set(navEl, { y: -12, autoAlpha: 0 })

      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })

      entrance
        .to('[data-hero-veil]', { autoAlpha: 0, duration: 1.0, ease: 'power2.out' }, 0)
        .to(
          experienceState,
          { environmentReveal: 1, duration: 1.25, ease: 'power2.out' },
          0.05,
        )
        .to(
          '[data-hero-line]',
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 1.05,
            ease: 'power4.out',
            stagger: 0.08,
          },
          0.35,
        )
        .to(
          '[data-hero-sub]',
          { y: 0, autoAlpha: 1, duration: 0.85 },
          0.72,
        )
        .to(
          '[data-hero-scroll]',
          { y: 0, autoAlpha: 1, duration: 0.72 },
          0.92,
        )
        .to(
          experienceState,
          { interactionWeight: 1, duration: 0.65, ease: 'power2.out' },
          0.6,
        )

      if (navEl) {
        entrance.to(navEl, { y: 0, autoAlpha: 1, duration: 0.72 }, 0.75)
      }

      // Smooth scroll-linked hero departure as Portrait scene approaches.
      gsap.to('[data-hero-content]', {
        y: -72,
        scale: 0.96,
        opacity: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      })
    }, scope)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="home-heading"
      className="relative flex min-h-svh w-full flex-col justify-between overflow-hidden px-[var(--gutter-inline)] pb-12 pt-28 md:pb-14"
    >
      {/* Initial dark veil fading into cosmic starfield */}
      <div
        data-hero-veil
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-void"
      />
      <div
        aria-hidden="true"
        className="hero-vignette pointer-events-none fixed inset-0 z-10"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-[var(--content-max-width)] flex-1 flex-col justify-center">
        <div
          data-hero-content
          className="mx-auto flex w-full max-w-4xl flex-col items-center text-center"
        >
          <p data-hero-sub className="tech-label mb-6 text-starlight/75">
            Personal Portfolio
          </p>

          <h1
            id="home-heading"
            className="font-display text-[clamp(2.4rem,8.4vw,7.4rem)] font-medium uppercase leading-[0.94] tracking-[-0.035em] text-frost-white"
          >
            <span className="block overflow-hidden pb-1">
              <span data-hero-line className="block">
                Sanchit
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span data-hero-line className="block">
                Marwah
              </span>
            </span>
          </h1>

          <p
            data-hero-sub
            className="mt-7 max-w-xl text-[0.9375rem] leading-[1.65] text-frost-grey/90 sm:text-[1.0625rem]"
          >
            Computer Science Student · Developer · Building Digital Experiences
          </p>
        </div>
      </div>

      {/* Minimal architectural scroll-down indicator */}
      <div className="relative z-20 mx-auto flex w-full max-w-[var(--content-max-width)] justify-center">
        <button
          type="button"
          data-hero-scroll
          onClick={() => scrollTo('#about')}
          aria-label="Scroll to about section"
          className="group flex min-h-[44px] flex-col items-center justify-center gap-3 px-4 transition-opacity duration-200 hover:opacity-100"
        >
          <span className="tech-label text-silver-grey transition-colors duration-150 group-hover:text-frost-white">
            Scroll
          </span>
          <span
            aria-hidden="true"
            className="relative h-11 w-px overflow-hidden bg-silver-grey/25"
          >
            <span className="scroll-indicator-pulse absolute inset-x-0 top-0 h-5 bg-frost-white" />
          </span>
        </button>
      </div>
    </section>
  )
}
