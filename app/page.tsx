"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"

// Lazy load landing page sections for faster initial load
const NavBar = dynamic(() => import("@/components/landing/nav-bar").then((m) => m.NavBar), {
  ssr: true,
  loading: () => <div className="h-16 bg-white" />,
})
const HeroSection = dynamic(() => import("@/components/landing/hero-section").then((m) => m.HeroSection), {
  ssr: true,
  loading: () => <div className="h-[500px] bg-[#fafaf8] animate-pulse" />,
})
const LogoBar = dynamic(() => import("@/components/landing/logo-bar").then((m) => m.LogoBar), {
  ssr: false,
  loading: () => <div className="h-24 bg-white animate-pulse" />,
})
const FeatureSplitGrid = dynamic(() => import("@/components/landing/feature-split-grid").then((m) => m.FeatureSplitGrid), {
  ssr: false,
})
const PricingMatrix = dynamic(() => import("@/components/landing/pricing-matrix").then((m) => m.PricingMatrix), {
  ssr: false,
})
const Testimonials = dynamic(() => import("@/components/landing/testimonials").then((m) => m.Testimonials), {
  ssr: false,
})
const FaqAccordion = dynamic(() => import("@/components/landing/faq-accordion").then((m) => m.FaqAccordion), {
  ssr: false,
})
const CtaSection = dynamic(() => import("@/components/landing/cta-section").then((m) => m.CtaSection), {
  ssr: false,
})
const Footer = dynamic(() => import("@/components/landing/footer").then((m) => m.Footer), {
  ssr: false,
})
const FloatingWhatsAppWidget = dynamic(() => import("@/components/landing/floating-whatsapp-widget").then((m) => m.FloatingWhatsAppWidget), {
  ssr: false,
})

export default function RootPage() {
  const router = useRouter()

  useEffect(() => {
    // Try to get session client-side and redirect if logged in
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          router.push("/dashboard")
        }
      })
      .catch(() => {
        // If session check fails, stay on landing page
      })
  }, [router])

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main>
        <HeroSection />
        <LogoBar />
        <FeatureSplitGrid />
        <PricingMatrix />
        <Testimonials />
        <FaqAccordion />
        <CtaSection />
      </main>
      <Footer />
      <FloatingWhatsAppWidget />
    </div>
  )
}