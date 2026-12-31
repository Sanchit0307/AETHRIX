import { useLayoutEffect, useRef, useState } from 'react'
import { CertificateCard } from '@/components/certifications/CertificateCard'
import { CertificateViewerModal } from '@/components/certifications/CertificateViewerModal'
import { CERTIFICATIONS, type CertificateEntry } from '@/data/certifications'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'
import { getRevealFromVars, getRevealToVars, MOTION } from '@/lib/motion'
import { navigateTo } from '@/lib/router'

interface CertificationsSectionProps {
  /** Renders as the standalone /certifications route header when true. */
  standalone?: boolean
  onBackHome?: () => void
}

/**
 * Section 06 — Dedicated Certifications showcase.
 * Reused verbatim between the main portfolio scroll sequence (Dashboard → Certifications → Contact)
 * and the standalone `/certifications` route — zero duplicate content or components.
 */
export function CertificationsSection({
  standalone = false,
  onBackHome,
}: CertificationsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const isCompact = useMediaQuery('(max-width: 767px)')
  const reducedMotion = useReducedMotion()
  const [selectedCert, setSelectedCert] = useState<CertificateEntry | null>(null)

  const featuredCert = CERTIFICATIONS.find((c) => c.featured) ?? CERTIFICATIONS[0]
  const otherCerts = CERTIFICATIONS.filter((c) => c.id !== featuredCert.id)

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope) return

    if (reducedMotion) {
      gsap.set('[data-cert-header], [data-cert-card]', {
        y: 0,
        opacity: 1,
        clearProps: 'filter',
      })
      return
    }

    const ctx = gsap.context(() => {
      if (standalone) {
        gsap.fromTo(
          '[data-cert-header]',
          getRevealFromVars({ y: 18, isCompact }),
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: isCompact ? 0.6 : MOTION.durationBase,
            ease: MOTION.ease,
            stagger: 0.08,
            clearProps: 'filter',
          },
        )
      } else {
        gsap.fromTo(
          '[data-cert-header]',
          getRevealFromVars({ y: 20, isCompact }),
          getRevealToVars({
            trigger: scope,
            start: 'top 82%',
            duration: MOTION.durationBase,
            stagger: 0.08,
            isCompact,
          }),
        )
      }

      const cards = scope.querySelectorAll<HTMLElement>('[data-cert-card]')
      gsap.fromTo(
        cards,
        getRevealFromVars({ y: 22, isCompact, withBlur: false }),
        getRevealToVars({
          trigger: standalone ? scope : '[data-cert-grid]',
          start: standalone ? 'top 95%' : 'top 86%',
          duration: MOTION.durationBase,
          stagger: 0.08,
          isCompact,
          withBlur: false,
        }),
      )
    }, scope)

    return () => ctx.revert()
  }, [isCompact, reducedMotion, standalone])

  const handleOpenCert = (
    certificate: CertificateEntry,
    triggerEl: HTMLButtonElement | null,
  ) => {
    triggerRef.current = triggerEl
    setSelectedCert(certificate)
  }

  const handleCloseCert = () => {
    setSelectedCert(null)
    const el = triggerRef.current
    triggerRef.current = null
    window.requestAnimationFrame(() => {
      el?.focus({ preventScroll: true })
    })
  }

  const HeadingTag = standalone ? 'h1' : 'h2'

  return (
    <section
      ref={sectionRef}
      id="certifications"
      aria-labelledby="certifications-heading"
      className={`relative z-20 px-[var(--gutter-inline)] ${
        standalone
          ? 'pb-16 pt-28 sm:pt-32 md:pb-24 md:pt-36'
          : 'py-20 sm:py-24 md:py-36'
      }`}
    >
      <div className="mx-auto w-full max-w-[var(--content-max-width)]">
        {/* Heading */}
        <header className="border-b border-starlight/12 pb-10 md:pb-12">
          <div data-cert-header className="flex flex-wrap items-center justify-between gap-3">
            {standalone ? (
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/"
                  onClick={(event) => {
                    event.preventDefault()
                    onBackHome?.()
                  }}
                  className="inline-flex min-h-[36px] items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-silver-grey transition-colors hover:text-frost-white"
                >
                  <span aria-hidden="true">←</span>
                  <span>Portfolio</span>
                </a>
                <span aria-hidden="true" className="text-silver-grey/40">
                  /
                </span>
                <span className="tech-label text-starlight/80">06 / Certifications</span>
              </div>
            ) : (
              <>
                <p className="tech-label text-starlight/75">06 / Certifications</p>
                <a
                  href="/certifications"
                  onClick={(event) => {
                    event.preventDefault()
                    navigateTo('/certifications')
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-silver-grey transition-colors hover:text-frost-white"
                >
                  <span>Dedicated Page</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </>
            )}
          </div>

          <HeadingTag
            id="certifications-heading"
            data-cert-header
            className="mt-4 font-display text-[clamp(2rem,4.8vw,3.9rem)] font-medium leading-[1.02] tracking-[-0.03em] text-frost-white"
          >
            Credentials &amp; Recognition
          </HeadingTag>

          <p
            data-cert-header
            className="mt-4 max-w-2xl text-[0.96rem] leading-[1.65] text-silver-grey sm:text-[1.02rem]"
          >
            A record of learning, achievement, and practical experience.
          </p>
        </header>

        {/* Featured First-Place Achievement */}
        <div data-cert-grid className="mt-10 md:mt-12">
          <CertificateCard certificate={featuredCert} onView={handleOpenCert} />
        </div>

        {/* Additional Certificates Gallery */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {otherCerts.map((cert) => (
            <CertificateCard
              key={cert.id}
              certificate={cert}
              onView={handleOpenCert}
            />
          ))}
        </div>

        {standalone && (
          <footer className="mt-16 flex items-center justify-between border-t border-starlight/10 pt-8 sm:mt-20">
            <span className="font-display text-xs uppercase tracking-[0.22em] text-silver-grey">
              Sanchit Marwah
            </span>
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault()
                onBackHome?.()
              }}
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-silver-grey transition-colors hover:text-frost-white"
            >
              Back to Home
            </a>
          </footer>
        )}
      </div>

      {selectedCert && (
        <CertificateViewerModal
          certificate={selectedCert}
          onClose={handleCloseCert}
        />
      )}
    </section>
  )
}
