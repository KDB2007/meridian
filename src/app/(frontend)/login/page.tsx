import type { Metadata } from 'next'
import LoginPage from '@/components/LoginPage'

export const metadata: Metadata = {
  title: 'Sign in — Meridian',
  description: 'Return to your Living Six-Pillar Map, daily rituals, and 90-day promise.',
}

export default function LoginRoute() {
  return <LoginPage />
}
