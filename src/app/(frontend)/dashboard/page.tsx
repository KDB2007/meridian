import { Suspense } from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import DashboardView from '@/components/DashboardView'
import { appAuth } from '@/lib/app-auth'

export const metadata: Metadata = {
  title: 'Your Sanctuary — Meridian',
  description:
    'Your Living Six-Pillar Map, three daily rituals, weekly quest, and 90-day promise in one warm morning view.',
}

export const dynamic = 'force-dynamic'

export default async function DashboardRoute() {
  const user = await appAuth.getCurrentUser()
  if (!user) {
    redirect('/login')
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F6F1E7] font-serif text-lg text-[#63574B]">
          Opening your sanctuary...
        </div>
      }
    >
      <DashboardView />
    </Suspense>
  )
}
