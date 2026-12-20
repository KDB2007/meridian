import {
  BADGE_CATALOG,
  PILLAR_ORDER,
  evaluateBadgeIds,
  getArchetypeForScores,
  getLocalDateKey,
  getWeeklyQuestForPillar,
  summarizePillarEvidence,
  type EvidenceSourceItem,
} from '@/data/meridianData'
import { getPayloadClient } from './payload'
import type {
  DailyRitual,
  EarnedBadge,
  LoggedMoment,
  MoodId,
  MotivationId,
  PaceId,
  PillarId,
  PillarScores,
  RhythmTimeId,
  SeasonId,
  UserProfile,
  WeeklyQuest,
} from '@/types/meridian'

const VALID_PILLARS = new Set<string>(PILLAR_ORDER)
const VALID_SEASONS = new Set<string>(['rebuilding', 'drifting', 'restless', 'juggling'])
const VALID_PACES = new Set<string>(['gentle', 'steady', 'deep'])
const VALID_TIMES = new Set<string>(['morning', 'midday', 'evening'])
const VALID_MOTIVATIONS = new Set<string>(['visual', 'gentle-nudge', 'self-trust', 'purpose'])
const VALID_MOODS = new Set<string>(['grounded', 'clear', 'tender', 'fired-up', 'foggy'])
const VALID_FRICTIONS = new Set<string>([
  'scrolling',
  'promises',
  'empty',
  'disconnected',
  'overthinking',
  'potential',
])
const VALID_DOTS = new Set<string>(['active', 'grace', 'today', 'upcoming'])

function clampScore(val: unknown, fallback = 30): number {
  const num = Number(val)
  if (!Number.isFinite(num)) return fallback
  return Math.max(0, Math.min(100, Math.round(num)))
}

export function sanitizeScores(input: unknown, fallback = 30): PillarScores {
  const obj = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  return {
    physical: clampScore(obj.physical, fallback),
    social: clampScore(obj.social, fallback),
    discipline: clampScore(obj.discipline, fallback),
    mental: clampScore(obj.mental, fallback),
    intellect: clampScore(obj.intellect, fallback),
    ambition: clampScore(obj.ambition, fallback),
  }
}

function pickEnum<T extends string>(val: unknown, valid: Set<string>, fallback: T): T {
  return typeof val === 'string' && valid.has(val) ? (val as T) : fallback
}

export function sanitizeRituals(input: unknown): DailyRitual[] {
  if (!Array.isArray(input)) return []
  return input.slice(0, 12).map((item, idx) => {
    const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    const pillar = pickEnum<PillarId>(r.pillar, VALID_PILLARS, 'discipline')
    return {
      id:
        typeof r.id === 'string' && r.id.trim()
          ? r.id.slice(0, 64)
          : typeof r.ritualId === 'string' && r.ritualId.trim()
            ? r.ritualId.slice(0, 64)
            : `ritual-${idx}`,
      title: typeof r.title === 'string' && r.title.trim() ? r.title.trim().slice(0, 160) : 'Daily ritual',
      subtitle: typeof r.subtitle === 'string' ? r.subtitle.trim().slice(0, 240) : '',
      pillar,
      minutes: Math.max(1, Math.min(180, Math.round(Number(r.minutes) || 10))),
      xp: Math.max(1, Math.min(30, Math.round(Number(r.xp) || 8))),
      completed: Boolean(r.completed),
      isCustom: Boolean(r.isCustom),
    }
  })
}

export function sanitizeLoggedMoments(input: unknown): LoggedMoment[] {
  if (!Array.isArray(input)) return []
  return input.slice(0, 40).map((item, idx) => {
    const m = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    const pillar = pickEnum<PillarId>(m.pillar, VALID_PILLARS, 'discipline')
    return {
      id:
        typeof m.id === 'string' && m.id.trim()
          ? m.id.slice(0, 64)
          : typeof m.momentId === 'string' && m.momentId.trim()
            ? m.momentId.slice(0, 64)
            : `moment-${idx}`,
      title: typeof m.title === 'string' && m.title.trim() ? m.title.trim().slice(0, 160) : 'Logged win',
      pillar,
      xp: Math.max(1, Math.min(30, Math.round(Number(m.xp) || 6))),
      timeLabel: typeof m.timeLabel === 'string' ? m.timeLabel.slice(0, 32) : '',
    }
  })
}

export function sanitizeWeekDots(
  input: unknown,
): ('active' | 'grace' | 'today' | 'upcoming')[] {
  if (!Array.isArray(input) || input.length === 0) {
    return ['upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'today']
  }
  const cleaned = input.slice(-7).map((d) =>
    typeof d === 'string' && VALID_DOTS.has(d)
      ? (d as 'active' | 'grace' | 'today' | 'upcoming')
      : 'upcoming',
  )
  while (cleaned.length < 7) {
    cleaned.unshift('upcoming')
  }
  return cleaned
}

export function sanitizeWeeklyQuest(input: unknown, anchorPillar: PillarId): WeeklyQuest {
  if (!input || typeof input !== 'object') {
    return getWeeklyQuestForPillar(anchorPillar)
  }
  const q = input as Record<string, unknown>
  const pillar = pickEnum<PillarId>(q.pillar, VALID_PILLARS, anchorPillar)
  if (typeof q.title !== 'string' || !q.title.trim()) {
    return getWeeklyQuestForPillar(pillar)
  }
  return {
    id:
      typeof q.id === 'string' && q.id.trim()
        ? q.id.slice(0, 64)
        : typeof q.questId === 'string' && q.questId.trim()
          ? q.questId.slice(0, 64)
          : `quest-${pillar}`,
    title: q.title.trim().slice(0, 180),
    description: typeof q.description === 'string' ? q.description.trim().slice(0, 320) : '',
    pillar,
    xp: Math.max(5, Math.min(30, Math.round(Number(q.xp) || 15))),
    completed: Boolean(q.completed),
  }
}

const VALID_BADGE_IDS = new Set(BADGE_CATALOG.map((b) => b.id))

export function sanitizeBadges(input: unknown): EarnedBadge[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const out: EarnedBadge[] = []
  for (const item of input.slice(0, 64)) {
    const b = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    const badgeId = typeof b.badgeId === 'string' ? b.badgeId : ''
    if (!badgeId || !VALID_BADGE_IDS.has(badgeId) || seen.has(badgeId)) continue
    seen.add(badgeId)
    out.push({
      badgeId,
      unlockedAt:
        typeof b.unlockedAt === 'string' && b.unlockedAt ? b.unlockedAt : new Date().toISOString(),
    })
  }
  return out
}

/**
 * Evaluates badge eligibility for a user document and permanently grants
 * any newly earned badges (server-side only; clients can never set
 * badges — see the field access on Users.badges). Returns the profile
 * (with badges merged in) and the badges granted by this call.
 */
export async function evaluateAndGrantBadges(userDoc: Record<string, unknown>): Promise<{
  profile: UserProfile
  newlyGranted: EarnedBadge[]
}> {
  const profile = payloadUserToProfile(userDoc)
  const existing = sanitizeBadges(userDoc.badges)
  const existingIds = new Set(existing.map((b) => b.badgeId))
  const now = new Date().toISOString()
  const newlyGranted = evaluateBadgeIds(profile)
    .filter((id) => !existingIds.has(id))
    .map((badgeId) => ({ badgeId, unlockedAt: now }))

  profile.badges = existing
  if (!newlyGranted.length) return { profile, newlyGranted }

  try {
    const payload = await getPayloadClient()
    const badges = [...existing, ...newlyGranted]
    await payload.update({
      collection: 'users' as never,
      id: userDoc.id as never,
      overrideAccess: true,
      data: { badges: badges.map((b) => ({ badgeId: b.badgeId, unlockedAt: b.unlockedAt })) } as never,
    })
    profile.badges = badges
    return { profile, newlyGranted }
  } catch (err) {
    console.error('[badges] grant failed:', err)
    return { profile, newlyGranted: [] }
  }
}

/** Converts a Payload Users document into our frontend UserProfile shape */
export function payloadUserToProfile(doc: Record<string, unknown>): UserProfile {
  const anchorPillar = pickEnum<PillarId>(doc.anchorPillar, VALID_PILLARS, 'discipline')
  const baselineScores = sanitizeScores(doc.baselineScores, 30)
  const scores = sanitizeScores(doc.scores, 30)
  const todayDelta = sanitizeScores(doc.todayDelta, 0)
  const rawFrictions = Array.isArray(doc.frictions) ? doc.frictions : []
  const frictions = rawFrictions.filter(
    (f): f is string => typeof f === 'string' && VALID_FRICTIONS.has(f),
  )

  return {
    id: doc.id as string | number,
    email: typeof doc.email === 'string' ? doc.email : undefined,
    membershipStatus:
      doc.membershipStatus === 'whop_member' || doc.membershipStatus === 'founder'
        ? doc.membershipStatus
        : 'free',
    isPersonalized: true,
    answers: {
      name: typeof doc.name === 'string' && doc.name.trim() ? doc.name : 'Explorer',
      season: pickEnum<SeasonId>(doc.season, VALID_SEASONS, 'restless'),
      frictions: frictions.length > 0 ? frictions : ['scrolling'],
      baselineScores,
      anchorPillar,
      pace: pickEnum<PaceId>(doc.pace, VALID_PACES, 'steady'),
      bestTime: pickEnum<RhythmTimeId>(doc.bestTime, VALID_TIMES, 'morning'),
      motivation: pickEnum<MotivationId>(doc.motivation, VALID_MOTIVATIONS, 'visual'),
      futurePromise:
        typeof doc.futurePromise === 'string' && doc.futurePromise.trim()
          ? doc.futurePromise
          : 'building the quiet confidence that comes from keeping my word.',
    },
    scores,
    todayDelta,
    rituals: sanitizeRituals(doc.rituals),
    loggedMoments: sanitizeLoggedMoments(doc.loggedMoments),
    weeklyQuest: sanitizeWeeklyQuest(doc.weeklyQuest, anchorPillar),
    dayClosed: Boolean(doc.dayClosed),
    eveningReflection: typeof doc.eveningReflection === 'string' ? doc.eveningReflection : '',
    rhythmDays: Math.max(0, Math.round(Number(doc.rhythmDays) || 1)),
    weekDots: sanitizeWeekDots(doc.weekDots),
    mood: pickEnum<MoodId>(doc.mood, VALID_MOODS, 'grounded'),
    lastActiveDate:
      typeof doc.lastActiveDate === 'string' && doc.lastActiveDate
        ? doc.lastActiveDate
        : getLocalDateKey(),
    createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : new Date().toISOString(),
    // Badges are server-granted (see evaluateAndGrantBadges) and are
    // intentionally NOT part of profileToPayloadData's allowlist.
    badges: sanitizeBadges(doc.badges),
  }
}

function eventDateLabel(iso: string): string {
  const date = new Date(iso)
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
    : 'Earlier'
}

function safeActivityLabel(value: unknown, fallback: string): string {
  const label = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, 120) : ''
  return label || fallback
}

/**
 * Builds the privacy-safe evidence summary from durable Meridian records.
 * Reflection prose is deliberately never read into evidence items; only
 * dates, counts, moods, and aggregate totals are used.
 */
export async function buildEvidenceSummary(
  user: { id: string | number },
  profile: UserProfile,
): Promise<UserProfile['evidenceSummary']> {
  const payload = await getPayloadClient()
  const items: EvidenceSourceItem[] = []
  const today = profile.lastActiveDate || getLocalDateKey()
  const push = (item: EvidenceSourceItem) => {
    if (VALID_PILLARS.has(item.pillar) && item.label.trim()) items.push(item)
  }

  try {
    const [reflections, activities] = await Promise.all([
      payload.find({
        collection: 'daily-reflections' as never,
        user: user as never,
        overrideAccess: false,
        where: { user: { equals: user.id } },
        sort: '-createdAt',
        limit: 100,
        depth: 0,
      } as never),
      payload.find({
        collection: 'activity-events' as never,
        overrideAccess: true,
        where: { user: { equals: user.id } },
        sort: '-createdAt',
        limit: 200,
        depth: 0,
      } as never),
    ])

    for (const raw of reflections.docs) {
      const doc = raw as unknown as Record<string, unknown>
      const occurredAt = typeof doc.createdAt === 'string' ? doc.createdAt : `${String(doc.dateKey || today)}T12:00:00.000Z`
      const ritualsCompleted = Math.max(0, Math.round(Number(doc.ritualsCompleted) || 0))
      const xpEarned = Math.max(0, Math.round(Number(doc.xpEarned) || 0))
      const mood = typeof doc.mood === 'string' ? doc.mood : 'reflected'
      const anchor = profile.answers.anchorPillar
      if (ritualsCompleted || xpEarned) {
        push({
          id: `reflection-${String(doc.id)}`,
          pillar: anchor,
          stance: 'supporting',
          kind: 'reflection',
          label: `Sealed ${eventDateLabel(occurredAt)} with ${ritualsCompleted} ritual${ritualsCompleted === 1 ? '' : 's'} kept and ${xpEarned} XP earned.`,
          occurredAt,
          weight: 1.4,
        })
      }
      push({
        id: `reflection-mood-${String(doc.id)}`,
        pillar: anchor,
        stance: 'supporting',
        kind: 'reflection',
        label: `Evening reflection recorded on ${eventDateLabel(occurredAt)}; mood logged as ${mood}.`,
        occurredAt,
        weight: 0.8,
      })
    }

    const eventKinds = new Map<string, EvidenceSourceItem['kind']>([
      ['ritual_completed', 'ritual'],
      ['win_logged', 'win'],
      ['quest_completed', 'quest'],
      ['day_sealed', 'reflection'],
    ])
    for (const raw of activities.docs) {
      const doc = raw as unknown as Record<string, unknown>
      const eventType = typeof doc.eventType === 'string' ? doc.eventType : ''
      const kind = eventKinds.get(eventType)
      const pillar = pickEnum<PillarId>(doc.pillar, VALID_PILLARS, profile.answers.anchorPillar)
      const occurredAt = typeof doc.createdAt === 'string' ? doc.createdAt : `${today}T12:00:00.000Z`
      if (kind) {
        push({
          id: `activity-${String(doc.id)}`,
          pillar,
          stance: 'supporting',
          kind,
          label: safeActivityLabel(doc.label, eventType.replaceAll('_', ' ')),
          occurredAt,
          weight: kind === 'quest' ? 1.8 : kind === 'reflection' ? 1.3 : 1,
        })
      }
    }
  } catch (err) {
    console.error('[evidence] durable history lookup failed:', err)
  }

  for (const ritual of profile.rituals) {
    push({
      id: `current-ritual-${ritual.id}`,
      pillar: ritual.pillar,
      stance: ritual.completed ? 'supporting' : 'counter',
      kind: 'ritual',
      label: ritual.completed
        ? `Kept today: ${ritual.title}`
        : `Still open today: ${ritual.title}`,
      occurredAt: `${today}T12:00:00.000Z`,
      weight: ritual.completed ? 1 : 0.45,
    })
  }

  for (const moment of profile.loggedMoments) {
    push({
      id: `current-win-${moment.id}`,
      pillar: moment.pillar,
      stance: 'supporting',
      kind: 'win',
      label: `Logged win: ${moment.title}`,
      occurredAt: `${today}T12:00:00.000Z`,
      weight: 1.25,
    })
  }

  if (profile.weeklyQuest?.completed) {
    push({
      id: `current-quest-${profile.weeklyQuest.id}`,
      pillar: profile.weeklyQuest.pillar,
      stance: 'supporting',
      kind: 'quest',
      label: `Weekly quest kept: ${profile.weeklyQuest.title}`,
      occurredAt: `${today}T12:00:00.000Z`,
      weight: 1.8,
    })
  }

  profile.weekDots.forEach((dot, index) => {
    if (dot !== 'grace') return
    push({
      id: `grace-${index}-${today}`,
      pillar: profile.answers.anchorPillar,
      stance: 'counter',
      kind: 'rhythm',
      label: 'Grace day recorded in the current 7-day rhythm.',
      occurredAt: `${today}T12:00:00.000Z`,
      weight: 0.7,
    })
  })

  return summarizePillarEvidence(profile, items)
}

/** Builds a strictly allowlisted Payload update object from a UserProfile */
export function profileToPayloadData(profile: UserProfile): Record<string, unknown> {
  const scores = sanitizeScores(profile.scores, 30)
  const baselineScores = sanitizeScores(profile.answers.baselineScores, 30)
  const todayDelta = sanitizeScores(profile.todayDelta, 0)
  const anchorPillar = pickEnum<PillarId>(profile.answers.anchorPillar, VALID_PILLARS, 'discipline')
  const { current: archetype } = getArchetypeForScores(scores)
  const rituals = sanitizeRituals(profile.rituals)
  const loggedMoments = sanitizeLoggedMoments(profile.loggedMoments)
  const weeklyQuest = sanitizeWeeklyQuest(profile.weeklyQuest, anchorPillar)
  const frictions = (profile.answers.frictions ?? []).filter((f) => VALID_FRICTIONS.has(f))

  return {
    name: (profile.answers.name || 'Explorer').trim().slice(0, 80) || 'Explorer',
    season: pickEnum<SeasonId>(profile.answers.season, VALID_SEASONS, 'restless'),
    frictions: frictions.length > 0 ? frictions.slice(0, 3) : ['scrolling'],
    anchorPillar,
    pace: pickEnum<PaceId>(profile.answers.pace, VALID_PACES, 'steady'),
    bestTime: pickEnum<RhythmTimeId>(profile.answers.bestTime, VALID_TIMES, 'morning'),
    motivation: pickEnum<MotivationId>(profile.answers.motivation, VALID_MOTIVATIONS, 'visual'),
    futurePromise: (
      profile.answers.futurePromise ||
      'building the quiet confidence that comes from keeping my word.'
    )
      .trim()
      .slice(0, 400),
    mood: pickEnum<MoodId>(profile.mood, VALID_MOODS, 'grounded'),
    rhythmDays: Math.max(0, Math.min(10000, Math.round(Number(profile.rhythmDays) || 1))),
    archetypeLevel: archetype.level,
    archetypeTitle: archetype.title,
    lastActiveDate: profile.lastActiveDate || getLocalDateKey(),
    dayClosed: Boolean(profile.dayClosed),
    eveningReflection: (profile.eveningReflection || '').trim().slice(0, 600),
    baselineScores,
    scores,
    todayDelta,
    weekDots: sanitizeWeekDots(profile.weekDots),
    rituals: rituals.map((r) => ({
      ritualId: r.id,
      title: r.title,
      subtitle: r.subtitle,
      pillar: r.pillar,
      minutes: r.minutes,
      xp: r.xp,
      completed: r.completed,
      isCustom: Boolean(r.isCustom),
    })),
    weeklyQuest: {
      questId: weeklyQuest.id,
      title: weeklyQuest.title,
      description: weeklyQuest.description,
      pillar: weeklyQuest.pillar,
      xp: weeklyQuest.xp,
      completed: weeklyQuest.completed,
    },
    loggedMoments: loggedMoments.map((m) => ({
      momentId: m.id,
      title: m.title,
      pillar: m.pillar,
      xp: m.xp,
      timeLabel: m.timeLabel,
    })),
  }
}

export type TrackableEventType =
  | 'onboarding_started'
  | 'blueprint_revealed'
  | 'account_created'
  | 'signed_in'
  | 'ritual_completed'
  | 'win_logged'
  | 'quest_completed'
  | 'day_sealed'

const VALID_EVENTS = new Set<string>([
  'onboarding_started',
  'blueprint_revealed',
  'account_created',
  'signed_in',
  'ritual_completed',
  'win_logged',
  'quest_completed',
  'day_sealed',
])

/** Records founder-visible activity telemetry safely without failing user interactions */
export async function recordActivityEvent(params: {
  eventType: TrackableEventType
  label: string
  userId?: string | number
  pillar?: PillarId
  metadata?: Record<string, unknown>
}) {
  if (!VALID_EVENTS.has(params.eventType)) return
  try {
    const payload = await getPayloadClient()
    // Trusted server-side analytics write (ActivityEvents is admin-only externally)
    await payload.create({
      collection: 'activity-events' as never,
      overrideAccess: true,
      data: {
        eventType: params.eventType,
        label: params.label.slice(0, 180),
        ...(params.userId !== undefined ? { user: params.userId } : {}),
        ...(params.pillar && VALID_PILLARS.has(params.pillar) ? { pillar: params.pillar } : {}),
        ...(params.metadata ? { metadata: params.metadata } : {}),
      } as never,
    })
  } catch {
    // Never block user experience on non-critical telemetry
  }
}
