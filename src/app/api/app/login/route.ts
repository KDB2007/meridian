import { NextResponse } from 'next/server'
import { rolloverProfileIfNewDay } from '@/data/meridianData'
import { appAuth } from '@/lib/app-auth'
import {
  payloadUserToProfile,
  profileToPayloadData,
  recordActivityEvent,
} from '@/lib/meridian-mapper'
import { getPayloadClient } from '@/lib/payload'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string }
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both your email and password.' },
        { status: 400 },
      )
    }

    const { user } = await appAuth.login(email, password)
    let profile = payloadUserToProfile(user)

    const rollover = rolloverProfileIfNewDay(profile)
    if (rollover.rolledOver) {
      profile = rollover.profile
      const payload = await getPayloadClient()
      await payload.update({
        collection: 'users' as never,
        id: user.id as never,
        user: user as never,
        overrideAccess: false,
        data: profileToPayloadData(profile) as never,
      })
    }

    await recordActivityEvent({
      eventType: 'signed_in',
      label: `${profile.answers.name} returned to sanctuary`,
      userId: user.id,
      pillar: profile.answers.anchorPillar,
    })

    return NextResponse.json({ ok: true, profile })
  } catch (err) {
    // Log the real failure server-side (bad credentials vs DB/config outage
    // look identical to the user, but not in the server logs).
    console.error('[api/app/login] login failed:', err)
    return NextResponse.json(
      { error: 'That email and password did not match. Please double-check and try again.' },
      { status: 401 },
    )
  }
}
