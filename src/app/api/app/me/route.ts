import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { buildEvidenceSummary, evaluateAndGrantBadges } from '@/lib/meridian-mapper'

export async function GET() {
  const user = await appAuth.getCurrentUser()
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null })
  }
  // Grant any newly earned badges (e.g. from the login-day rollover) so
  // the dashboard can celebrate them on load. Idempotent.
  const { profile, newlyGranted } = await evaluateAndGrantBadges(
    user as unknown as Record<string, unknown>,
  )
  profile.evidenceSummary = await buildEvidenceSummary(user, profile)
  return NextResponse.json({
    authenticated: true,
    user: {
      id: profile.id,
      name: profile.answers.name,
      email: profile.email,
      rhythmDays: profile.rhythmDays,
      membershipStatus: profile.membershipStatus,
    },
    profile,
    newBadges: newlyGranted,
  })
}
