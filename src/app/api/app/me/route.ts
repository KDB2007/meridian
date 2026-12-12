import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { payloadUserToProfile } from '@/lib/meridian-mapper'

export async function GET() {
  const user = await appAuth.getCurrentUser()
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null })
  }
  const profile = payloadUserToProfile(user)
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
  })
}
