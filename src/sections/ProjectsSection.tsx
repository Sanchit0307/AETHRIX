import { useLayoutEffect, useRef } from 'react'
import { experienceState } from '@/canvas/state/experienceState'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { PROJECTS } from '@/data/projects'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'

/**
 * Scene 3 — Premotio-inspired pinned horizontal project showcase with real
 * screenshots, clip-path media reveals, perspective depth, and 3D card tilt.
 */
export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLSpanElement>(null)
  const activeIndexRef = useRef<HTMLSpanElement>(null)
  const isCompact = useMediaQuery('(max-width: 767px)')
  const isCoarsePointer = useMediaQuery('(pointer: coarse)')
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const scope = sectionRef.current
    const track = trackRef.current
    if (!scope || !track) return

    const cards = Array.from(
      track.querySelectorAll<HTMLElement>('[data-project-card]'),
    )
    const copyBlocks = cards.map((card) =>
      card.querySelector<HTMLElement>('[data-project-copy]'),
    )
    const plates = cards.map((card) =>
      card.querySelector<HTMLElement>('[data-project-plate]'),
    )
    const medias = cards.map((card) =>
      card.querySelector<HTMLElement>('[data-project-media]'),
    )

    if (reducedMotion) {
      experienceState.horizontalProgress = 0
      gsap.set(track, { x: 0 })
      gsap.set(cards, { clearProps: 'transform,opacity' })
      gsap.set(medias.filter(Boolean), { clearProps: 'clipPath' })
      gsap.set(plates.filter(Boolean), { clearProps: 'transform' })
      gsap.set(copyBlocks.filter(Boolean), { clearProps: 'transform' })
      if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)'
      return
    }

    const ctx = gsap.context(() => {
      if (isCompact) {
        experienceState.horizontalProgress = 0
        cards.forEach((card, index) => {
          gsap.fromTo(
            card,
            { y: 30, opacity: 0, scale: 0.97 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.78,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 86%',
                once: true,
              },
            },
          )
          const media = medias[index]
          if (media) {
            gsap.fromTo(
              media,
              { clipPath: 'inset(10% 0% 10% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 84%',
                  once: true,
                },
              },
            )
          }
        })
        return
      }

      const computeMetrics = () => {
        const firstCard = cards[0]
        const lastCard = cards[cards.length - 1]
        if (!firstCard || !lastCard) return { startX: 0, endX: 0, distance: 0 }

        const viewportCenter = window.innerWidth / 2
        const firstCenter = firstCard.offsetLeft + firstCard.offsetWidth / 2
        const lastCenter = lastCard.offsetLeft + lastCard.offsetWidth / 2

        const startX = viewportCenter - firstCenter
        const endX = viewportCenter - lastCenter
        return { startX, endX, distance: Math.max(0, startX - endX) }
      }

      const updateCardTransforms = () => {
        const viewportCenter = window.innerWidth / 2
        const normRange = Math.max(window.innerWidth * 0.6, 380)

        let closestIdx = 0
        let closestDist = Infinity

        for (let i = 0; i < cards.length; i += 1) {
          const card = cards[i]
          const rect = card.getBoundingClientRect()
          const cardCenter = rect.left + rect.width / 2
          const rawDist = (cardCenter - viewportCenter) / normRange
          const d = Math.max(-1.6, Math.min(1.6, rawDist))
          const absD = Math.abs(d)

          if (absD < closestDist) {
            closestDist = absD
            closestIdx = i
          }

          const scale = 1 - Math.min(absD, 1.35) * 0.1
          const opacity = 1 - Math.min(absD, 1.35) * 0.54
          const rotateY = -d * 7.5
          const offsetY = absD * 26

          card.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`
          card.style.opacity = opacity.toFixed(3)

          const plate = plates[i]
          if (plate) {
            plate.style.transform = `translate3d(${(-d * 20).toFixed(2)}px, 0, 0)`
          }
          const copy = copyBlocks[i]
          if (copy) {
            copy.style.transform = `translate3d(${(d * 14).toFixed(2)}px, 0, 0)`
          }
        }

        if (activeIndexRef.current) {
          activeIndexRef.current.textContent = String(closestIdx + 1).padStart(2, '0')
        }
      }

      // Subtle entrance clip reveal on first screenshot frame.
      gsap.fromTo(
        medias.filter(Boolean),
        { clipPath: 'inset(6% 4% 6% 4%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: scope,
            start: 'top 72%',
            once: true,
          },
        },
      )

      gsap.fromTo(
        track,
        { x: () => computeMetrics().startX },
        {
          x: () => computeMetrics().endX,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top top',
            end: () => `+=${Math.round(computeMetrics().distance * 1.15)}`,
            pin: true,
            scrub: 0.72,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onRefresh: () => {
              updateCardTransforms()
            },
            onUpdate: (self) => {
              experienceState.horizontalProgress = self.progress
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress).toFixed(4)})`
              }
              updateCardTransforms()
            },
            onLeave: () => {
              experienceState.horizontalProgress = 1
            },
            onLeaveBack: () => {
              experienceState.horizontalProgress = 0
            },
          },
        },
      )

      requestAnimationFrame(updateCardTransforms)
    }, scope)

    return () => {
      experienceState.horizontalProgress = 0
      ctx.revert()
    }
  }, [isCompact, reducedMotion])

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-20 flex min-h-svh w-full flex-col justify-center overflow-hidden py-20 sm:py-24 md:py-20"
    >
      <div className="mx-auto mb-8 w-full max-w-[var(--content-max-width)] px-[var(--gutter-inline)] md:mb-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="tech-label text-starlight/75">03 / Selected Work</p>
            <h2
              id="projects-heading"
              className="mt-2.5 font-display text-[clamp(2rem,4.4vw,3.5rem)] font-medium leading-[1.03] tracking-[-0.03em] text-frost-white"
            >
              Projects
            </h2>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <span className="tech-label text-frost-white">
              <span ref={activeIndexRef}>01</span> / {String(PROJECTS.length).padStart(2, '0')}
            </span>
            <span
              aria-hidden="true"
              className="relative h-px w-28 overflow-hidden bg-starlight/20"
            >
              <span
                ref={progressBarRef}
                className="block h-full w-full origin-left bg-frost-white"
                style={{ transform: 'scaleX(0.06)' }}
              />
            </span>
          </div>
        </div>
      </div>

      <div className="w-full px-[var(--gutter-inline)] md:px-0 [perspective:1400px]">
        <div
          ref={trackRef}
          className="flex flex-col gap-8 md:w-max md:flex-row md:items-stretch md:gap-16 lg:gap-20"
        >
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              enableTilt={!reducedMotion && !isCoarsePointer && !isCompact}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
