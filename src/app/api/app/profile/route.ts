import { NextResponse } from 'next/server'
import { PILLAR_ORDER, getArchetypeForScores, getLocalDateKey } from '@/data/meridianData'
import { appAuth } from '@/lib/app-auth'
import {
  buildEvidenceSummary,
  evaluateAndGrantBadges,
  payloadUserToProfile,
  profileToPayloadData,
  recordActivityEvent,
  type TrackableEventType,
} from '@/lib/meridian-mapper'
import { getPayloadClient } from '@/lib/payload'
import type { PillarId, UserProfile } from '@/types/meridian'

export async function GET() {
  const user = await appAuth.getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })
  }
  const profile = payloadUserToProfile(user)
  profile.evidenceSummary = await buildEvidenceSummary(user, profile)
  return NextResponse.json({ profile })
}

export async function PATCH(request: Request) {
  const user = await appAuth.getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to save your map.' }, { status: 401 })
  }

  try {
    const body = (await request.json()) as {
      profile?: UserProfile
      activityEvent?: {
        eventType: TrackableEventType
        label: string
        pillar?: PillarId
      }
    }

    if (!body.profile) {
      return NextResponse.json({ error: 'Missing profile payload.' }, { status: 400 })
    }

    const allowlistedData = profileToPayloadData(body.profile)
    const payload = await getPayloadClient()

    const updated = await payload.update({
      collection: 'users' as never,
      id: user.id as never,
      user: user as never,
      overrideAccess: false,
      data: allowlistedData as never,
    })

    const savedProfile = payloadUserToProfile(updated as unknown as Record<string, unknown>)

    // If evening close was sealed with a reflection, persist durable reflection entry
    if (
      body.activityEvent?.eventType === 'day_sealed' &&
      savedProfile.dayClosed &&
      savedProfile.eveningReflection
    ) {
      const dateKey = savedProfile.lastActiveDate || getLocalDateKey()
      const xpEarned = PILLAR_ORDER.reduce((sum, p) => sum + savedProfile.todayDelta[p], 0)
      const ritualsCompleted = savedProfile.rituals.filter((r) => r.completed).length
      const { current: archetype } = getArchetypeForScores(savedProfile.scores)

      const existing = await payload.find({
        collection: 'daily-reflections' as never,
        user: user as never,
        overrideAccess: false,
        where: {
          and: [{ user: { equals: user.id } }, { dateKey: { equals: dateKey } }],
        },
        limit: 1,
      })

      if (existing.docs.length > 0) {
        await payload.update({
          collection: 'daily-reflections' as never,
          id: (existing.docs[0] as unknown as { id: string | number }).id as never,
          user: user as never,
          overrideAccess: false,
          data: {
            reflection: savedProfile.eveningReflection,
            mood: savedProfile.mood,
            ritualsCompleted,
            xpEarned,
            archetypeTitle: archetype.title,
          } as never,
        })
      } else {
        await payload.create({
          collection: 'daily-reflections' as never,
          user: user as never,
          overrideAccess: false,
          data: {
            user: user.id,
            dateKey,
            reflection: savedProfile.eveningReflection,
            mood: savedProfile.mood,
            ritualsCompleted,
            xpEarned,
            archetypeTitle: archetype.title,
          } as never,
        })
      }
    }

    if (body.activityEvent) {
      await recordActivityEvent({
        eventType: body.activityEvent.eventType,
        label: body.activityEvent.label,
        userId: user.id,
        pillar: body.activityEvent.pillar,
      })
    }

    // Server-side badge evaluation (clients can never set badges).
    const granted = await evaluateAndGrantBadges(updated as unknown as Record<string, unknown>)
    savedProfile.badges = granted.profile.badges
    savedProfile.evidenceSummary = await buildEvidenceSummary(user, savedProfile)

    return NextResponse.json({ ok: true, profile: savedProfile, newBadges: granted.newlyGranted })
  } catch {
    return NextResponse.json(
      { error: 'Could not save your changes right now.' },
      { status: 500 },
    )
  }
}
