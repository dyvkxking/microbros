"use client"

import dynamic from "next/dynamic"

const OnboardingWizard = dynamic(
  () => import("@/components/onboarding/OnboardingWizard").then((m) => m.OnboardingWizard),
  { ssr: false }
)

export function OnboardingClient() {
  return <OnboardingWizard />
}