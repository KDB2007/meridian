import { NextResponse } from 'next/server'
import { createProfileFromOnboarding } from '@/data/meridianData'
import { appAuth } from '@/lib/app-auth'
import {
  evaluateAndGrantBadges,
  profileToPayloadData,
  recordActivityEvent,
  sanitizeRituals,
} from '@/lib/meridian-mapper'
import { getPayloadClient } from '@/lib/payload'
import type { OnboardingAnswers } from '@/types/meridian'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string
      password?: string
      answers?: OnboardingAnswers
      // Optional rituals the user picked via Swap on the blueprint screen.
      // Only slot-for-slot replacements whose pillar matches the generated
      // slot are honored (after sanitization); anything else is ignored.
      rituals?: unknown
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Choose a password with at least 8 characters.' },
        { status: 400 },
      )
    }

    const answers: OnboardingAnswers = body.answers || {
      name: email.split('@')[0] || 'Explorer',
      season: 'restless',
      frictions: ['scrolling'],
      baselineScores: {
        physical: 32,
        social: 38,
        discipline: 24,
        mental: 35,
        intellect: 44,
        ambition: 42,
      },
      anchorPillar: 'discipline',
      pace: 'steady',
      bestTime: 'morning',
      motivation: 'visual',
      futurePromise: 'building the quiet confidence that comes from keeping my word.',
    }

    const freshProfile = createProfileFromOnboarding(answers)

    if (Array.isArray(body.rituals)) {
      const sanitized = sanitizeRituals(body.rituals)
      freshProfile.rituals = freshProfile.rituals.map((slot, i) => {
        const candidate = sanitized[i]
        return candidate && candidate.pillar === slot.pillar
          ? { ...candidate, id: slot.id, completed: false }
          : slot
      })
    }

    const allowlistedData = profileToPayloadData(freshProfile)
    const payload = await getPayloadClient()

    const created = await payload.create({
      collection: 'users' as never,
      overrideAccess: false,
      data: {
        email,
        password,
        ...allowlistedData,
      } as never,
    })

    const { user } = await appAuth.login(email, password)
    // Grant starting badges (archetype level from baseline scores, etc.).
    const { profile, newlyGranted } = await evaluateAndGrantBadges(
      user as unknown as Record<string, unknown>,
    )

    await recordActivityEvent({
      eventType: 'account_created',
      label: `${profile.answers.name} sealed Page One (${profile.answers.anchorPillar})`,
      userId: (created as unknown as { id: string | number }).id,
      pillar: profile.answers.anchorPillar,
      metadata: {
        season: profile.answers.season,
        pace: profile.answers.pace,
      },
    })

    return NextResponse.json({ ok: true, profile, newBadges: newlyGranted }, { status: 201 })
  } catch (err) {
    console.error('[api/app/signup] signup failed:', err)
    const message = err instanceof Error ? err.message : ''
    // Only a real unique-violation on the users.email column counts as
    // EMAIL_EXISTS. The previous /email/i match misreported DB outages
    // (whose error text mentions the email column) as duplicate accounts.
    // Payload reports a duplicate email as a ValidationError whose
    // data.errors contains { path: 'email', message: '...already registered.' }.
    // A raw Postgres unique-violation (23505) is the fallback signal.
    const fieldErrors = (
      err as { data?: { errors?: { field?: string; path?: string; message?: string }[] } }
    )?.data?.errors
    const cause = (err as { cause?: { code?: string } })?.cause
    const isDuplicateEmail =
      (Array.isArray(fieldErrors) &&
        fieldErrors.some(
          (e) =>
            (e?.path === 'email' || e?.field === 'email') &&
            /unique|already|exist/i.test(e?.message || ''),
        )) ||
      (cause?.code === '23505' && /users.*email|email.*unique/i.test(message))
    if (isDuplicateEmail) {
      return NextResponse.json(
        {
          error: 'An account with this email already exists. Try signing in instead.',
          code: 'EMAIL_EXISTS',
        },
        { status: 409 },
      )
    }
    return NextResponse.json(
      { error: 'We could not create your account right now. Please try again.' },
      { status: 500 },
    )
  }
}
