import { Suspense } from 'react'
import type { Metadata } from 'next'
import ResetPasswordPage from '@/components/ResetPasswordPage'

export const metadata: Metadata = {
  title: 'Reset password — Meridian',
  description: 'Choose a new password for your Meridian account.',
}

export default function ResetPasswordRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F6F1E7] font-serif text-lg text-[#63574B]">
          Opening your sanctuary...
        </div>
      }
    >
      <ResetPasswordPage />
    </Suspense>
  )
}
