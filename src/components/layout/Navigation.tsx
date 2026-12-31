import { useEffect, useState } from 'react'
import { useSmoothScroll } from '@/app/providers/smoothScrollContext'
import { NAV_ITEMS, type NavItem } from '@/data/projects'
import { webShooterController } from '@/features/webShooter/controller'
import { navigateTo, useAppRoute } from '@/lib/router'

export function Navigation() {
  const { scrollTo } = useSmoothScroll()
  const route = useAppRoute()
  const [activeId, setActiveId] = useState<NavItem['id']>('home')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (route !== '/') return

    const sections: Array<{ id: NavItem['id']; el: HTMLElement | null }> = [
      { id: 'home', el: document.getElementById('home') },
      { id: 'about', el: document.getElementById('about') },
      { id: 'projects', el: document.getElementById('projects') },
      { id: 'stack', el: document.getElementById('stack') },
      { id: 'dashboard', el: document.getElementById('dashboard') },
      { id: 'certifications', el: document.getElementById('certifications') },
      { id: 'contact', el: document.getElementById('contact') },
    ]

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length === 0) return
        const match = sections.find((s) => s.el === visible[0].target)
        if (match) setActiveId(match.id)
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.25, 0.5] },
    )

    sections.forEach((s) => {
      if (s.el) observer.observe(s.el)
    })

    // Portrait follows directly beneath About and belongs to the About arc.
    const portraitEl = document.getElementById('portrait')
    const portraitObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActiveId('about')
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.2 },
    )
    if (portraitEl) portraitObserver.observe(portraitEl)

    return () => {
      observer.disconnect()
      portraitObserver.disconnect()
    }
  }, [route])

  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  const handleNavigate = (id: NavItem['id']) => {
    setMobileOpen(false)
    setActiveId(id)
    if (route === '/certifications' && id === 'certifications') {
      scrollTo(0)
      return
    }
    if (route !== '/') {
      navigateTo(id === 'home' ? '/' : `/#${id}`)
      return
    }
    scrollTo(`#${id}`)
  }

  const isCertificationsRoute = route === '/certifications'

  return (
    <header
      data-hero-nav
      className="fixed inset-x-0 top-0 z-40 border-b border-starlight/10 bg-void/65 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[var(--content-max-width)] items-center justify-between gap-4 px-[var(--gutter-inline)]">
        <div className="flex items-center gap-3.5">
          <a
            href={route === '/' ? '#home' : '/'}
            onClick={(event) => {
              event.preventDefault()
              handleNavigate('home')
            }}
            className="flex min-h-[44px] items-center font-display text-xs font-medium uppercase tracking-[0.2em] text-frost-white transition-opacity duration-200 hover:opacity-80 sm:text-[13px] sm:tracking-[0.22em]"
          >
            Sanchit Marwah
          </a>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-starlight/18 md:inline-block"
          />

          <button
            type="button"
            title="Play AETHRIX"
            aria-label="Play AETHRIX — Open Game Mode introduction"
            onClick={() => {
              setMobileOpen(false)
              webShooterController.openIntro()
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-transparent text-silver-grey transition-all duration-200 hover:border-starlight/25 hover:bg-starlight/8 hover:text-frost-white md:h-8 md:w-8"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="6" width="20" height="12" rx="3" />
              <path d="M6 12h4" />
              <path d="M8 10v4" />
              <circle cx="15.5" cy="11" r="0.8" fill="currentColor" stroke="none" />
              <circle cx="17.8" cy="13" r="0.8" fill="currentColor" stroke="none" />
            </svg>
          </button>
        </div>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-4 lg:gap-6 xl:gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = isCertificationsRoute
                ? item.id === 'certifications'
                : activeId === item.id
              const href =
                isCertificationsRoute && item.id === 'certifications'
                  ? '/certifications'
                  : route === '/'
                    ? `#${item.id}`
                    : `/#${item.id}`
              return (
                <li key={item.id}>
                  <a
                    href={href}
                    aria-current={
                      isActive
                        ? isCertificationsRoute && item.id === 'certifications'
                          ? 'page'
                          : 'location'
                        : undefined
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      handleNavigate(item.id)
                    }}
                    className={`relative inline-flex items-center py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-200 lg:text-[11px] lg:tracking-[0.16em] ${
                      isActive
                        ? 'text-frost-white'
                        : 'text-silver-grey hover:text-frost-white'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-px origin-center bg-frost-white transition-transform duration-300 ease-out ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-end font-mono text-[11px] uppercase tracking-[0.16em] text-frost-grey transition-colors duration-150 hover:text-frost-white md:hidden"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-starlight/10 bg-void/95 px-[var(--gutter-inline)] py-3 backdrop-blur-lg md:hidden"
        >
          <ul className="flex flex-col divide-y divide-starlight/8">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = isCertificationsRoute
                ? item.id === 'certifications'
                : activeId === item.id
              const href =
                isCertificationsRoute && item.id === 'certifications'
                  ? '/certifications'
                  : route === '/'
                    ? `#${item.id}`
                    : `/#${item.id}`
              return (
                <li key={item.id}>
                  <a
                    href={href}
                    aria-current={
                      isActive
                        ? isCertificationsRoute && item.id === 'certifications'
                          ? 'page'
                          : 'location'
                        : undefined
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      handleNavigate(item.id)
                    }}
                    className={`flex min-h-[48px] items-center justify-between py-2 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                      isActive ? 'text-frost-white' : 'text-silver-grey hover:text-frost-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] text-silver-grey/60 tabular-nums">
                      0{idx + 1}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </header>
  )
}
