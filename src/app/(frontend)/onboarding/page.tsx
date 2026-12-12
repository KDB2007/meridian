import { Suspense } from 'react'
import type { Metadata } from 'next'
import OnboardingFlow from '@/components/OnboardingFlow'

export const metadata: Metadata = {
  title: 'Draw Your Living Map — Meridian',
  description:
    'Answer nine honest questions, watch your six-pillar hex awaken, and seal Page One of your personal blueprint.',
}

export default function OnboardingRoute() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F1E7] flex items-center justify-center font-serif text-lg text-[#63574B]">
          Opening your sanctuary...
        </div>
      }
    >
      <OnboardingFlow />
    </Suspense>
  )
}
