import { useLayoutEffect, useRef } from 'react'
import { TechCard } from '@/components/stack/TechCard'
import { TECH_STACK } from '@/data/techStack'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'

/**
 * Scene 5 — Dedicated interactive 3D Tech Stack experience.
 * Floating frosted-glass cards grouped across verified Frontend, Backend & Services,
 * and Tools categories with click/tap-to-flip descriptions.
 */
export function TechStackSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const isCoarsePointer = useMediaQuery('(pointer: coarse)')
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope) return

    if (reducedMotion) {
      gsap.set('[data-stack-heading], [data-stack-card]', { y: 0, opacity: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-stack-heading]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: scope,
            start: 'top 76%',
            once: true,
          },
        },
      )

      const groups = scope.querySelectorAll<HTMLElement>('[data-stack-group]')
      groups.forEach((group) => {
        const cards = group.querySelectorAll<HTMLElement>('[data-stack-card]')
        gsap.fromTo(
          cards,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            stagger: 0.07,
            scrollTrigger: {
              trigger: group,
              start: 'top 82%',
              once: true,
            },
          },
        )
      })
    }, scope)

    return () => ctx.revert()
  }, [reducedMotion])

  const enableTilt = !reducedMotion && !isCoarsePointer

  return (
    <section
      ref={sectionRef}
      id="stack"
      aria-labelledby="stack-heading"
      className="relative z-20 px-[var(--gutter-inline)] py-28 md:py-36"
    >
      <div className="mx-auto w-full max-w-[var(--content-max-width)]">
        <div className="mb-16 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-stack-heading className="tech-label text-starlight/75">
              05 / Tech Stack
            </p>
            <h2
              id="stack-heading"
              data-stack-heading
              className="mt-3 font-display text-[clamp(2.25rem,4.6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.03em] text-frost-white"
            >
              Tools &amp; Craft
            </h2>
          </div>

          <p
            data-stack-heading
            className="max-w-sm text-[0.9375rem] leading-[1.65] text-silver-grey"
          >
            Select any card to flip it and read how each technology fits into my
            workflow.
          </p>
        </div>

        <div className="space-y-16">
          {TECH_STACK.map((category) => (
            <div key={category.id} data-stack-group>
              <div className="mb-6 flex items-baseline justify-between border-b border-starlight/12 pb-3">
                <div className="flex items-baseline gap-4">
                  <span className="tech-label text-frost-white">
                    {category.index}
                  </span>
                  <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-frost-white">
                    {category.title}
                  </h3>
                </div>
                <span className="tech-label text-silver-grey">
                  {String(category.items.length).padStart(2, '0')}
                </span>
              </div>

              <div
                className={`grid grid-cols-2 gap-4 sm:gap-5 ${
                  category.id === 'frontend' || category.id === 'backend'
                    ? 'md:grid-cols-3 lg:grid-cols-5'
                    : 'md:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {category.items.map((item) => (
                  <TechCard
                    key={item.id}
                    item={item}
                    enableTilt={enableTilt}
                    reducedMotion={reducedMotion}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
