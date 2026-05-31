"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

const OnboardingWizard = dynamic(
  () => import("@/components/onboarding/OnboardingWizard").then((m) => m.OnboardingWizard),
  { ssr: false }
)

export default function OnboardingGate() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (localStorage.getItem("onboarding_completed") !== "true") {
      const timer = setTimeout(() => setShow(true), 800)
      return () => clearTimeout(timer)
    }
  }, [])

  if (!show) return null
  return <OnboardingWizard />
}