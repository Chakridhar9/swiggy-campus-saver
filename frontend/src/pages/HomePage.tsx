import { useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { FinalCtaSection } from '../components/landing/FinalCtaSection'
import { HeroSection } from '../components/landing/HeroSection'
import { HowItWorksSection } from '../components/landing/HowItWorksSection'
import { LandingFooter } from '../components/landing/LandingFooter'
import { LandingNavbar } from '../components/landing/LandingNavbar'
import { ProductPreviewSection } from '../components/landing/ProductPreviewSection'
import { StudentCentricSection } from '../components/landing/StudentCentricSection'
import { ValuePropositionSection } from '../components/landing/ValuePropositionSection'

export function HomePage() {
  const { isAuthenticated } = useAuth()

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden bg-brand-bg text-brand-charcoal">
      <LandingNavbar
        isAuthenticated={isAuthenticated}
        onNavigateSection={scrollToSection}
      />

      <main>
        <HeroSection
          isAuthenticated={isAuthenticated}
          onExploreFeatures={() => scrollToSection('features')}
        />
        <ValuePropositionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ProductPreviewSection />
        <StudentCentricSection />
        <FinalCtaSection isAuthenticated={isAuthenticated} />
      </main>

      <LandingFooter
        isAuthenticated={isAuthenticated}
        onNavigateSection={scrollToSection}
      />
    </div>
  )
}
