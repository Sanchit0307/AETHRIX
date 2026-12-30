import { useLayoutEffect, useRef } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'
import { getRevealFromVars, getRevealToVars, MOTION } from '@/lib/motion'

const ABOUT_LINES: readonly string[] = [
  'I am a B.Tech Computer Science student at SRM University, Delhi-NCR, focused on software development and building thoughtful digital products.',
  'My learning journey centers on hands-on personal and collaborative projects — turning ideas into clean, working web interfaces.',
  'I enjoy exploring modern web technologies, frontend architecture, and interactive experiences that feel calm and deliberate.',
]

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const isCompact = useMediaQuery('(max-width: 767px)')
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope) return

    if (reducedMotion) {
      gsap.set('[data-about-reveal], [data-about-line]', {
        y: 0,
        yPercent: 0,
        opacity: 1,
        clearProps: 'filter',
      })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-about-reveal]',
        getRevealFromVars({ y: 20, isCompact }),
        getRevealToVars({
          trigger: scope,
          start: 'top 82%',
          duration: MOTION.durationBase,
          stagger: 0.08,
          isCompact,
        }),
      )

      gsap.fromTo(
        '[data-about-line]',
        { yPercent: isCompact ? 65 : 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isCompact ? 0.68 : MOTION.durationSlow,
          ease: MOTION.easeDisplay,
          stagger: isCompact ? 0.08 : 0.12,
          scrollTrigger: {
            trigger: '[data-about-lines]',
            start: 'top 84%',
            once: true,
          },
        },
      )

      if (!isCompact) {
        gsap.to('[data-about-parallax]', {
          y: -30,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        })
      }
    }, scope)

    return () => ctx.revert()
  }, [isCompact, reducedMotion])

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative z-20 px-[var(--gutter-inline)] py-16 sm:py-20 md:py-28"
    >
      <div className="mx-auto grid w-full max-w-[var(--content-max-width)] grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-16">
        <div data-about-parallax className="md:col-span-4">
          <p data-about-reveal className="tech-label text-starlight/75">
            02 / About
          </p>
          <h2
            id="about-heading"
            data-about-reveal
            className="mt-3 font-display text-[clamp(2rem,4.8vw,3.9rem)] font-medium leading-[1.02] tracking-[-0.03em] text-frost-white md:mt-4"
          >
            About
          </h2>
          <p data-about-reveal className="tech-label mt-4 text-silver-grey md:mt-6">
            SRM University · 2025 – 2029
          </p>
        </div>

        <div className="md:col-span-8">
          <div data-about-lines className="space-y-5 md:space-y-6">
            {ABOUT_LINES.map((line) => (
              <div key={line} className="overflow-hidden">
                <p
                  data-about-line
                  className="font-display text-[clamp(1.2rem,2.45vw,2.05rem)] font-normal leading-[1.36] tracking-[-0.02em] text-frost-white/95 md:leading-[1.34]"
                >
                  {line}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
