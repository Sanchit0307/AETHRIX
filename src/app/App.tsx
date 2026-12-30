import { useEffect } from 'react'
import { SmoothScrollProvider } from '@/app/providers/SmoothScrollProvider'
import { ExperienceCanvas } from '@/canvas/ExperienceCanvas'
import { experienceState } from '@/canvas/state/experienceState'
import { Navigation } from '@/components/layout/Navigation'
import { SkipLink } from '@/components/ui/SkipLink'
import { ReturningVisitorBanner } from '@/features/visitor/ReturningVisitorBanner'
import { WebShooterOverlay } from '@/features/webShooter/WebShooterOverlay'
import { ScrollTrigger } from '@/lib/gsap'
import { AboutSection } from '@/sections/AboutSection'
import { ContactSection } from '@/sections/ContactSection'
import { DashboardSection } from '@/sections/DashboardSection'
import { HomeSection } from '@/sections/HomeSection'
import { PortraitSection } from '@/sections/PortraitSection'
import { ProjectsSection } from '@/sections/ProjectsSection'
import { TechStackSection } from '@/sections/TechStackSection'

export function App() {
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
    })

    return () => {
      cancelAnimationFrame(rafId)
      trigger.kill()
    }
  }, [])

  return (
    <SmoothScrollProvider>
      <SkipLink />
      <ExperienceCanvas />
      <WebShooterOverlay />
      <Navigation />
      <ReturningVisitorBanner />
      <main id="main-content" className="relative z-20 overflow-x-clip">
        <HomeSection />
        <AboutSection />
        <PortraitSection />
        <ProjectsSection />
        <TechStackSection />
        <DashboardSection />
        <ContactSection />
      </main>
    </SmoothScrollProvider>
  )
}
