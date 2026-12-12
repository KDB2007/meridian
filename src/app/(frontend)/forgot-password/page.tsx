import type { Metadata } from 'next'
import ForgotPasswordPage from '@/components/ForgotPasswordPage'

export const metadata: Metadata = {
  title: 'Forgot password — Meridian',
  description: 'Request a link to choose a new password for your Meridian account.',
}

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />
}
