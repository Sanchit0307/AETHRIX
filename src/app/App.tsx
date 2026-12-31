import { useEffect } from 'react'
import { SmoothScrollProvider } from '@/app/providers/SmoothScrollProvider'
import { ExperienceCanvas } from '@/canvas/ExperienceCanvas'
import { experienceState } from '@/canvas/state/experienceState'
import { Navigation } from '@/components/layout/Navigation'
import { SkipLink } from '@/components/ui/SkipLink'
import { ReturningVisitorBanner } from '@/features/visitor/ReturningVisitorBanner'
import { WebShooterOverlay } from '@/features/webShooter/WebShooterOverlay'
import { ScrollTrigger } from '@/lib/gsap'
import { useAppRoute } from '@/lib/router'
import { CertificationsPage } from '@/pages/CertificationsPage'
import { AboutSection } from '@/sections/AboutSection'
import { CertificationsSection } from '@/sections/CertificationsSection'
import { ContactSection } from '@/sections/ContactSection'
import { DashboardSection } from '@/sections/DashboardSection'
import { HomeSection } from '@/sections/HomeSection'
import { PortraitSection } from '@/sections/PortraitSection'
import { ProjectsSection } from '@/sections/ProjectsSection'
import { TechStackSection } from '@/sections/TechStackSection'

function PortfolioHome() {
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        experienceState.scrollProgress = self.progress
      },
    })

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()

      const hash = window.location.hash
      if (hash && hash.length > 1) {
        const target = document.querySelector(hash)
        target?.scrollIntoView({ behavior: 'auto', block: 'start' })
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
    })

    return () => {
      cancelAnimationFrame(rafId)
      trigger.kill()
    }
  }, [])

  return (
    <main id="main-content" className="relative z-20 overflow-x-clip">
      <HomeSection />
      <AboutSection />
      <PortraitSection />
      <ProjectsSection />
      <TechStackSection />
      <DashboardSection />
      <CertificationsSection />
      <ContactSection />
    </main>
  )
}

export function App() {
  const route = useAppRoute()

  useEffect(() => {
    if (route === '/certifications') {
      document.title = 'Certifications — Sanchit Marwah'
      experienceState.environmentReveal = 1
      experienceState.horizontalProgress = 0
      window.scrollTo({ top: 0, behavior: 'auto' })
    } else {
      document.title = 'Sanchit Marwah — Portfolio'
    }
  }, [route])

  return (
    <SmoothScrollProvider>
      <SkipLink />
      <ExperienceCanvas />
      <WebShooterOverlay />
      <Navigation />
      <ReturningVisitorBanner />
      {route === '/certifications' ? <CertificationsPage /> : <PortfolioHome />}
    </SmoothScrollProvider>
  )
}
