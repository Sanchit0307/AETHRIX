import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'

/**
 * Scene 2 — Dedicated dominant portrait reveal.
 * Pinned cinematic unveiling where Sanchit's real photograph fills the frame
 * first, and supporting typography emerges progressively deeper in the scroll.
 */
export function PortraitSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope) return

    if (reducedMotion) {
      gsap.set('[data-portrait-stage]', { y: 0, scale: 1, opacity: 1 })
      gsap.set('[data-portrait-frame]', {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
      })
      gsap.set('[data-portrait-img]', { scale: 1, yPercent: 0, filter: 'grayscale(38%) contrast(1.06) brightness(0.95)' })
      gsap.set('[data-portrait-meta]', { y: 0, opacity: 1 })
      return
    }

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: '+=165%',
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
        },
      })

      // Stage A: Portrait emerges as the dominant visual event.
      timeline
        .fromTo(
          '[data-portrait-frame]',
          {
            clipPath: 'inset(28% 22% 28% 22%)',
            opacity: 0.12,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            ease: 'power2.inOut',
            duration: 1.0,
          },
          0,
        )
        .fromTo(
          '[data-portrait-img]',
          {
            scale: 1.26,
            yPercent: 6,
            filter: 'grayscale(85%) contrast(1.08) brightness(0.76)',
          },
          {
            scale: 1.02,
            yPercent: -3,
            filter: 'grayscale(32%) contrast(1.06) brightness(0.96)',
            ease: 'power2.out',
            duration: 1.25,
          },
          0,
        )
        .fromTo(
          '[data-portrait-corners]',
          { scale: 0.9, opacity: 0 },
          { scale: 1, opacity: 1, ease: 'power2.out', duration: 0.7 },
          0.3,
        )

      // Stage B: Supporting typography enters progressively after the image establishes.
      timeline.fromTo(
        '[data-portrait-meta]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'power3.out',
          duration: 0.65,
          stagger: 0.12,
        },
        0.72,
      )

      // Stage C: Controlled departure into the Project Showcase.
      timeline.to(
        '[data-portrait-stage]',
        {
          scale: 0.95,
          y: -36,
          opacity: 0.45,
          ease: 'power1.in',
          duration: 0.55,
        },
        1.55,
      )
    }, scope)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={sectionRef}
      id="portrait"
      aria-label="Portrait of Sanchit Marwah"
      className="relative z-20 flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-[var(--gutter-inline)] py-20"
    >
      <div
        data-portrait-stage
        className="relative mx-auto flex w-full max-w-[var(--content-max-width)] flex-col items-center justify-center"
      >
        {/* Minimal top index emerging after the photo establishes */}
        <p
          data-portrait-meta
          className="tech-label mb-6 text-starlight/80"
        >
          02 / Portrait
        </p>

        {/* Dominant centered photograph */}
        <div className="relative w-full max-w-[21rem] sm:max-w-[25rem] md:max-w-[29rem]">
          <div
            data-portrait-corners
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3.5 sm:-inset-5"
          >
            <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-starlight/35" />
            <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-starlight/35" />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-starlight/35" />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-starlight/35" />
          </div>

          <figure
            data-portrait-frame
            className="relative aspect-[4/5] max-h-[68svh] w-full overflow-hidden border border-starlight/15 bg-midnight/70"
          >
            <img
              data-portrait-img
              src="/images/sanchit-portrait.jpg"
              alt="Portrait of Sanchit Marwah"
              loading="eager"
              className="h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/65 via-transparent to-midnight/15"
            />
          </figure>
        </div>

        {/* Progressive bottom editorial caption */}
        <div className="mt-7 flex max-w-xl flex-col items-center text-center">
          <p
            data-portrait-meta
            className="font-display text-[clamp(1.25rem,2.4vw,1.9rem)] font-medium tracking-[-0.025em] text-frost-white"
          >
            Sanchit Marwah
          </p>
          <p
            data-portrait-meta
            className="mt-2 text-[0.9375rem] leading-[1.6] text-silver-grey"
          >
            B.Tech Computer Science &amp; Engineering · New Delhi, India
          </p>
        </div>
      </div>
    </section>
  )
}
