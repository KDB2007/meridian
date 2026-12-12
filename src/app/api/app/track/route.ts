import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { recordActivityEvent, type TrackableEventType } from '@/lib/meridian-mapper'
import type { PillarId } from '@/types/meridian'

const PUBLIC_FUNNEL_EVENTS = new Set<TrackableEventType>([
  'onboarding_started',
  'blueprint_revealed',
])

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventType?: TrackableEventType
      label?: string
      pillar?: PillarId
      metadata?: Record<string, unknown>
    }

    if (!body.eventType || !PUBLIC_FUNNEL_EVENTS.has(body.eventType)) {
      return NextResponse.json({ error: 'Unsupported event.' }, { status: 400 })
    }

    const user = await appAuth.getCurrentUser()
    await recordActivityEvent({
      eventType: body.eventType,
      label: typeof body.label === 'string' && body.label.trim() ? body.label.trim() : body.eventType,
      userId: user?.id,
      pillar: body.pillar,
      metadata: body.metadata,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
