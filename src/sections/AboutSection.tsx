import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'

const ABOUT_LINES: readonly string[] = [
  'I am a B.Tech Computer Science student at SRM University, Delhi-NCR, focused on software development and building thoughtful digital products.',
  'My learning journey centers on hands-on personal and collaborative projects — turning ideas into clean, working web interfaces.',
  'I enjoy exploring modern web technologies, frontend architecture, and interactive experiences that feel calm and deliberate.',
]

const SKILL_GROUPS: readonly { group: string; items: readonly string[] }[] = [
  {
    group: 'Languages',
    items: ['Python', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    group: 'Frontend & Web',
    items: ['HTML', 'CSS', 'React', 'Next.js', 'Tailwind CSS', 'Astro', 'Vite'],
  },
  {
    group: 'Backend & Data',
    items: ['Node.js', 'Express.js', 'Firebase', 'Firestore', 'Supabase', 'PostgreSQL', 'MySQL', 'MongoDB'],
  },
  {
    group: 'Tools',
    items: ['Git', 'GitHub', 'Vercel', 'VS Code'],
  },
]

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope) return

    if (reducedMotion) {
      gsap.set('[data-about-reveal], [data-about-line], [data-about-skill]', {
        y: 0,
        yPercent: 0,
        opacity: 1,
      })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-about-reveal]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: scope,
            start: 'top 76%',
            once: true,
          },
        },
      )

      gsap.fromTo(
        '[data-about-line]',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power4.out',
          stagger: 0.14,
          scrollTrigger: {
            trigger: '[data-about-lines]',
            start: 'top 78%',
            once: true,
          },
        },
      )

      gsap.fromTo(
        '[data-about-skill]',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: '[data-about-skills]',
            start: 'top 84%',
            once: true,
          },
        },
      )

      gsap.to('[data-about-parallax]', {
        y: -34,
        ease: 'none',
        scrollTrigger: {
          trigger: scope,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      })
    }, scope)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative z-20 px-[var(--gutter-inline)] py-28 md:py-40"
    >
      <div className="mx-auto grid w-full max-w-[var(--content-max-width)] grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
        <div data-about-parallax className="md:col-span-4">
          <p data-about-reveal className="tech-label text-starlight/75">
            04 / About
          </p>
          <h2
            id="about-heading"
            data-about-reveal
            className="mt-4 font-display text-[clamp(2.3rem,4.8vw,3.9rem)] font-medium leading-[1.02] tracking-[-0.03em] text-frost-white"
          >
            About
          </h2>
          <p data-about-reveal className="tech-label mt-6 text-silver-grey">
            SRM University · 2025 – 2029
          </p>
        </div>

        <div className="md:col-span-8">
          <div data-about-lines className="space-y-6">
            {ABOUT_LINES.map((line) => (
              <div key={line} className="overflow-hidden">
                <p
                  data-about-line
                  className="font-display text-[clamp(1.3rem,2.45vw,2.05rem)] font-normal leading-[1.34] tracking-[-0.02em] text-frost-white/95"
                >
                  {line}
                </p>
              </div>
            ))}
          </div>

          <div
            data-about-skills
            className="mt-16 grid grid-cols-1 gap-8 border-t border-starlight/12 pt-10 sm:grid-cols-2"
          >
            {SKILL_GROUPS.map((category) => (
              <div key={category.group} data-about-skill>
                <h3 className="tech-label text-frost-white">{category.group}</h3>
                <p className="mt-3 text-[0.9375rem] leading-[1.7] text-silver-grey">
                  {category.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
