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
const StatsBar = dynamic(() => import("@/components/landing/stats-bar").then((m) => m.StatsBar), {
  ssr: false,
})
const BentoGrid = dynamic(() => import("@/components/landing/bento-grid").then((m) => m.BentoGrid), {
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
        <StatsBar />
        <BentoGrid />
        <FaqAccordion />
        <CtaSection />
      </main>
      <Footer />
      <FloatingWhatsAppWidget />
    </div>
  )
}