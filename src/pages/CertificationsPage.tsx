import { useSmoothScroll } from '@/app/providers/smoothScrollContext'
import { navigateTo } from '@/lib/router'
import { CertificationsSection } from '@/sections/CertificationsSection'

/**
 * Standalone `/certifications` route wrapping the exact same
 * `CertificationsSection` component used in the main portfolio flow.
 */
export function CertificationsPage() {
  const { scrollTo } = useSmoothScroll()

  const handleBackHome = () => {
    navigateTo('/')
    scrollTo(0)
  }

  return (
    <main id="main-content" className="relative z-20 min-h-[100svh] overflow-x-clip">
      <CertificationsSection standalone onBackHome={handleBackHome} />
    </main>
  )
}
