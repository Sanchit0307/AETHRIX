import { useEffect, useState } from 'react'
import { useSmoothScroll } from '@/app/providers/smoothScrollContext'
import { NAV_ITEMS, type NavItem } from '@/data/projects'

export function Navigation() {
  const { scrollTo } = useSmoothScroll()
  const [activeId, setActiveId] = useState<NavItem['id']>('home')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const sections: Array<{ id: NavItem['id']; el: HTMLElement | null }> = [
      { id: 'home', el: document.getElementById('home') },
      { id: 'projects', el: document.getElementById('projects') },
      { id: 'about', el: document.getElementById('about') },
      { id: 'stack', el: document.getElementById('stack') },
      { id: 'dashboard', el: document.getElementById('dashboard') },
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

    const portraitEl = document.getElementById('portrait')
    const portraitObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActiveId('home')
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.2 },
    )
    if (portraitEl) portraitObserver.observe(portraitEl)

    return () => {
      observer.disconnect()
      portraitObserver.disconnect()
    }
  }, [])

  const handleNavigate = (id: NavItem['id']) => {
    setMobileOpen(false)
    setActiveId(id)
    scrollTo(`#${id}`)
  }

  return (
    <header
      data-hero-nav
      className="fixed inset-x-0 top-0 z-40 border-b border-starlight/10 bg-void/55 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[var(--content-max-width)] items-center justify-between px-[var(--gutter-inline)]">
        <a
          href="#home"
          onClick={(event) => {
            event.preventDefault()
            handleNavigate('home')
          }}
          className="font-display text-xs font-medium uppercase tracking-[0.22em] text-frost-white transition-opacity duration-150 hover:opacity-80 sm:text-[13px]"
        >
          Sanchit Marwah
        </a>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-7 lg:gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      event.preventDefault()
                      handleNavigate(item.id)
                    }}
                    className={`relative py-1 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-200 ${
                      isActive
                        ? 'text-frost-white'
                        : 'text-silver-grey hover:text-frost-white'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-px bg-frost-white transition-transform duration-300 ${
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
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-frost-grey transition-colors hover:text-frost-white md:hidden"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-starlight/10 bg-void/95 px-[var(--gutter-inline)] py-5 backdrop-blur-lg md:hidden"
        >
          <ul className="flex flex-col gap-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      event.preventDefault()
                      handleNavigate(item.id)
                    }}
                    className={`block py-1 font-mono text-xs uppercase tracking-[0.18em] ${
                      isActive ? 'text-frost-white' : 'text-silver-grey'
                    }`}
                  >
                    {item.label}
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
