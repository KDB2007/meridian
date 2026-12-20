'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import {
  Check,
  Clock,
  Download,
  Flame,
  LogOut,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
  Scale,
  ShieldCheck,
} from 'lucide-react'
import BrandMark from './BrandMark'
import BadgeMedallion from './BadgeMedallion'
import HexRadar from './HexRadar'
import {
  MOOD_WEATHER,
  PILLAR_ORDER,
  PILLARS,
  compute90DayProjection,
  getAlternateRitual,
  getLocalDateKey,
  getResonanceInfo,
  getWeeklyQuestForPillar,
  BADGE_CATALOG,
  getArchetypeForScores,
  getBadgeMeta,
} from '@/data/meridianData'
import type {
  EarnedBadge,
  MoodId,
  PillarEvidenceItem,
  PillarEvidenceSummary,
  PillarId,
  PillarScores,
  UserProfile,
} from '@/types/meridian'
import { downloadBlueprintKeepsake } from '@/utils/exportBlueprint'
import { playHexChime, playResonantChord, playSoftTap } from '@/utils/sound'

type ActivityEvent = {
  eventType: 'ritual_completed' | 'win_logged' | 'quest_completed' | 'day_sealed'
  label: string
  pillar?: PillarId
}

const MOOD_ORDER: MoodId[] = ['grounded', 'clear', 'tender', 'fired-up', 'foggy']

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function totalOf(scores: PillarScores): number {
  return PILLAR_ORDER.reduce((sum, id) => sum + scores[id], 0)
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function formatEvidenceDate(iso?: string): string {
  if (!iso) return 'No dated activity yet'
  const date = new Date(iso)
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
    : 'Earlier'
}

function confidenceStyles(confidence: PillarEvidenceSummary['confidence']) {
  if (confidence === 'high') return 'border-[#A94723]/50 bg-[#FBE9E2] text-[#A94723]'
  if (confidence === 'medium') return 'border-[#D8CBB2] bg-[#F6F1E7] text-[#63574B]'
  return 'border-[#E4D8C6] bg-[#FCF9F3] text-[#756552]'
}

function EvidenceItemRow({ item, shareView }: { item: PillarEvidenceItem; shareView: boolean }) {
  return (
    <li className="flex gap-2.5 text-[12.5px] leading-relaxed text-[#4E4338]">
      <span
        aria-hidden="true"
        className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${item.stance === 'supporting' ? 'bg-[#A94723]' : 'bg-[#B3A695]'}`}
      />
      <span className="min-w-0">
        <span className="block">{shareView ? 'Personal activity hidden in share view' : item.label}</span>
        <span className="mt-0.5 block font-mono text-[9.5px] tracking-[0.08em] uppercase text-[#756552]">
          {shareView ? 'Private record' : formatEvidenceDate(item.occurredAt)}
        </span>
      </span>
    </li>
  )
}

export default function DashboardView() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [selectedPillar, setSelectedPillar] = useState<PillarId>('discipline')
  const [hexVariant, setHexVariant] = useState<'obsidian' | 'linen'>('obsidian')
  const [pulseKey, setPulseKey] = useState(0)
  const [tab, setTab] = useState<'today' | 'reflect' | 'evidence'>('today')
  const [evidenceShareView, setEvidenceShareView] = useState(false)
  const [celebration, setCelebration] = useState<EarnedBadge[] | null>(null)
  const [greeting, setGreeting] = useState('Hello')
  const [reflection, setReflection] = useState('')
  const [addingRitual, setAddingRitual] = useState(false)
  const [newRitualTitle, setNewRitualTitle] = useState('')
  const [newRitualPillar, setNewRitualPillar] = useState<PillarId>('discipline')
  const [focusId, setFocusId] = useState<string | null>(null)
  const [focusRemaining, setFocusRemaining] = useState(0)
  const [focusRunning, setFocusRunning] = useState(false)

  useEffect(() => {
    const hour = new Date().getHours()
    setGreeting(hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening')
  }, [])

  // Auto-dismiss the badge celebration after a few seconds.
  useEffect(() => {
    if (!celebration) return
    const t = window.setTimeout(() => setCelebration(null), 8000)
    return () => window.clearTimeout(t)
  }, [celebration])

  useEffect(() => {
    let cancelled = false

    fetch('/api/app/me')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            authenticated?: boolean
            profile?: UserProfile
            newBadges?: EarnedBadge[]
          } | null,
        ) => {
          if (cancelled) return
          if (data?.authenticated && data.profile) {
            setProfile(data.profile)
            if (data.newBadges?.length) setCelebration(data.newBadges)
          setSelectedPillar(data.profile.answers.anchorPillar)
          setReflection(data.profile.eveningReflection ?? '')
          setLoading(false)
          return
        }
        router.replace('/login')
      })
      .catch(() => {
        if (cancelled) return
        router.replace('/login')
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!focusRunning) return
    if (focusRemaining <= 0) {
      setFocusRunning(false)
      playResonantChord(soundEnabled)
      return
    }
    const timer = window.setInterval(() => {
      setFocusRemaining((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [focusRunning, focusRemaining, soundEnabled])

  async function persist(next: UserProfile, event?: ActivityEvent): Promise<boolean> {
    setProfile(next)
    setError(null)
    setSaving(true)
    try {
      const res = await fetch('/api/app/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: next, ...(event ? { activityEvent: event } : {}) }),
      })
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; profile?: UserProfile; error?: string; newBadges?: EarnedBadge[] }
        | null

      if (!res.ok) {
        setError(data?.error || 'Could not save that just now. Please try again.')
        return false
      }
      if (data?.profile) {
        setProfile(data.profile)
      }
      if (data?.newBadges?.length) {
        setCelebration(data.newBadges)
        playResonantChord(soundEnabled)
      }
      return true
    } catch {
      setError('Connection issue while saving. Please try again.')
      return false
    } finally {
      setSaving(false)
    }
  }

  function toggleRitual(ritualId: string) {
    if (!profile) return
    const ritual = profile.rituals.find((r) => r.id === ritualId)
    if (!ritual) return

    const completing = !ritual.completed
    const delta = completing ? ritual.xp : -ritual.xp
    const scores: PillarScores = { ...profile.scores }
    const todayDelta: PillarScores = { ...profile.todayDelta }
    scores[ritual.pillar] = clampScore(scores[ritual.pillar] + delta)
    todayDelta[ritual.pillar] = Math.max(0, todayDelta[ritual.pillar] + delta)

    if (completing) {
      playHexChime(soundEnabled)
      setPulseKey((k) => k + 1)
    } else {
      playSoftTap(soundEnabled)
    }

    void persist(
      {
        ...profile,
        scores,
        todayDelta,
        rituals: profile.rituals.map((r) =>
          r.id === ritualId ? { ...r, completed: completing } : r,
        ),
      },
      completing
        ? {
            eventType: 'ritual_completed',
            label: `${ritual.title} · ${ritual.minutes} min`,
            pillar: ritual.pillar,
          }
        : undefined,
    )
  }

  function logQuickWin(pillar: PillarId, title: string, xp: number) {
    if (!profile) return
    const scores: PillarScores = { ...profile.scores }
    const todayDelta: PillarScores = { ...profile.todayDelta }
    scores[pillar] = clampScore(scores[pillar] + xp)
    todayDelta[pillar] = Math.max(0, todayDelta[pillar] + xp)

    playHexChime(soundEnabled)
    setPulseKey((k) => k + 1)
    void persist(
      {
        ...profile,
        scores,
        todayDelta,
        loggedMoments: [
          {
            id: `win-${Date.now()}`,
            title,
            pillar,
            xp,
            timeLabel: new Intl.DateTimeFormat('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            }).format(new Date()),
          },
          ...profile.loggedMoments,
        ].slice(0, 40),
      },
      { eventType: 'win_logged', label: title, pillar },
    )
  }

  function swapRitual(ritualId: string) {
    if (!profile) return
    const ritual = profile.rituals.find((r) => r.id === ritualId)
    if (!ritual || ritual.completed) return

    const alternative = getAlternateRitual(ritual.pillar, ritual.title)
    playSoftTap(soundEnabled)
    void persist({
      ...profile,
      rituals: profile.rituals.map((r) =>
        r.id === ritualId ? { ...r, ...alternative, id: r.id, completed: false } : r,
      ),
    })
  }

  function addRitual() {
    if (!profile) return
    const title = newRitualTitle.trim()
    if (!title) return

    playHexChime(soundEnabled)
    setAddingRitual(false)
    setNewRitualTitle('')
    void persist({
      ...profile,
      rituals: [
        ...profile.rituals,
        {
          id: `custom-${Date.now()}`,
          title: title.slice(0, 160),
          subtitle: PILLARS[newRitualPillar].tagline,
          pillar: newRitualPillar,
          minutes: 10,
          xp: 6,
          completed: false,
          isCustom: true,
        },
      ].slice(0, 12),
    })
  }

  function toggleQuest() {
    if (!profile?.weeklyQuest) return
    const quest = profile.weeklyQuest
    const completing = !quest.completed
    const delta = completing ? quest.xp : -quest.xp
    const scores: PillarScores = { ...profile.scores }
    const todayDelta: PillarScores = { ...profile.todayDelta }
    scores[quest.pillar] = clampScore(scores[quest.pillar] + delta)
    todayDelta[quest.pillar] = Math.max(0, todayDelta[quest.pillar] + delta)

    if (completing) {
      playResonantChord(soundEnabled)
      setPulseKey((k) => k + 1)
    } else {
      playSoftTap(soundEnabled)
    }

    void persist(
      {
        ...profile,
        scores,
        todayDelta,
        weeklyQuest: { ...quest, completed: completing },
      },
      completing ? { eventType: 'quest_completed', label: quest.title, pillar: quest.pillar } : undefined,
    )
  }

  function swapQuest() {
    if (!profile?.weeklyQuest) return
    const nextQuest = getWeeklyQuestForPillar(profile.weeklyQuest.pillar, profile.weeklyQuest.id)
    playSoftTap(soundEnabled)
    void persist({ ...profile, weeklyQuest: nextQuest })
  }

  function chooseMood(mood: MoodId) {
    if (!profile) return
    playSoftTap(soundEnabled)
    void persist({ ...profile, mood })
  }

  function sealDay() {
    if (!profile || profile.dayClosed) return
    const trimmed = reflection.trim()
    if (!trimmed) {
      setError('Add one honest line about today before you seal it.')
      return
    }

    playResonantChord(soundEnabled)
    setPulseKey((k) => k + 1)
    void persist(
      { ...profile, dayClosed: true, eveningReflection: trimmed.slice(0, 600) },
      { eventType: 'day_sealed', label: 'Sealed the day', pillar: profile.answers.anchorPillar },
    )
  }

  function openKeepsake() {
    if (!profile) return
    playResonantChord(soundEnabled)
    downloadBlueprintKeepsake({
      name: profile.answers.name,
      scores: profile.scores,
      baselineScores: profile.answers.baselineScores,
      anchorPillar: profile.answers.anchorPillar,
      futurePromise: profile.answers.futurePromise,
    })
  }

  function startFocus(ritualId: string) {
    const ritual = profile?.rituals.find((r) => r.id === ritualId)
    if (!ritual) return
    playSoftTap(soundEnabled)
    setFocusId(ritualId)
    setFocusRemaining(ritual.minutes * 60)
    setFocusRunning(true)
  }

  async function signOut() {
    try {
      await fetch('/api/app/logout', { method: 'POST' })
    } catch {
      // The cookie is cleared server-side; a network miss should not block leaving.
    }
    router.push('/')
    router.refresh()
  }

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F1E7] font-serif text-lg text-[#63574B]">
        Opening your sanctuary...
      </div>
    )
  }

  const firstName = profile.answers.name.split(' ')[0] || 'friend'
  const keptCount = profile.rituals.filter((r) => r.completed).length
  const growthLogged = totalOf(profile.todayDelta)
  const resonance = getResonanceInfo(profile.scores)
  const projectedScores = compute90DayProjection(
    profile.scores,
    profile.answers.anchorPillar,
    profile.answers.pace,
  )
  const selectedMeta = PILLARS[selectedPillar]
  const archetypeInfo = getArchetypeForScores(profile.scores)
  const earnedBadgeMap = new Map((profile.badges ?? []).map((b) => [b.badgeId, b]))
  const selectedEvidence = (profile.evidenceSummary ?? []).find((item) => item.pillar === selectedPillar)
  const evidenceDelta = selectedEvidence
    ? selectedEvidence.score - selectedEvidence.baselineScore
    : profile.scores[selectedPillar] - profile.answers.baselineScores[selectedPillar]
  const quest = profile.weeklyQuest
  const focusRitual = profile.rituals.find((r) => r.id === focusId) ?? null
  const greetingIcon =
    greeting === 'Good evening' ? (
      <Flame className="h-3 w-3 text-[#A94723]" />
    ) : (
      <Sun className="h-3 w-3 text-[#A94723]" />
    )

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F6F1E7] text-[#211B16]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_80%_0%,#F7DFC9_0%,rgba(247,223,201,0.45)_38%,rgba(246,241,231,0)_65%)]"
      />

      <AnimatePresence>
        {celebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#161412]/55 p-5 backdrop-blur-sm"
            onClick={() => setCelebration(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.35 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] border border-[#E4D8C6] bg-[#FCF9F3] p-7 text-center shadow-[0_30px_70px_-25px_rgba(22,20,18,0.6)]"
            >
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A94723]">
                {celebration.length > 1 ? 'New marks earned' : 'New mark earned'}
              </p>
              <div className="mt-4 flex items-start justify-center gap-4">
                {celebration.map((b) => (
                  <div key={b.badgeId} className="flex flex-col items-center gap-2">
                    <BadgeMedallion badgeId={b.badgeId} earned size="lg" />
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#211B16]">
                      {getBadgeMeta(b.badgeId)?.title}
                    </span>
                    <span className="max-w-[130px] font-serif text-xs italic text-[#63574B]">
                      {getBadgeMeta(b.badgeId)?.essence}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCelebration(null)}
                className="mt-6 cursor-pointer rounded-full bg-[#211B16] px-6 py-2.5 text-sm font-medium text-[#F6F1E7] transition-colors hover:bg-[#A94723]"
              >
                Keep going
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-40 border-b border-[#E8DDCD] bg-[#F6F1E7]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Meridian home">
              <BrandMark />
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-[#E4D8C6] bg-[#FCF9F3] px-3 py-1.5 text-[11px] font-medium text-[#4E4338] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5C8A52]" />
              {profile.answers.name} · saved
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#E4D8C6] bg-[#FCF9F3] px-3 py-1.5 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#6E6154] sm:inline-flex">
              {greetingIcon}
              {greeting === 'Good evening' ? 'Quiet dusk' : 'Warm sun'}
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute studio audio' : 'Turn studio audio on'}
              className="cursor-pointer flex h-8 w-8 items-center justify-center rounded-full border border-[#E4D8C6] bg-[#FCF9F3] text-[#6E6154] transition-colors hover:border-[#C85A32] hover:text-[#A94723]"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D8C6] bg-[#FCF9F3] px-3 py-1.5 text-[11px] font-medium text-[#4E4338]">
              <Flame className="h-3 w-3 text-[#A94723]" />
              {profile.rhythmDays} {profile.rhythmDays === 1 ? 'day' : 'days'} in rhythm
            </span>

            <Link
              href="/onboarding"
              className="rounded-full border border-[#E4D8C6] bg-[#FCF9F3] px-3.5 py-1.5 text-[11px] font-medium text-[#4E4338] transition-colors hover:border-[#C85A32] hover:text-[#211B16]"
            >
              Personalize
            </Link>

            <Link
              href="/"
              className="px-1 text-[11px] font-medium text-[#6E6154] transition-colors hover:text-[#211B16]"
            >
              Home
            </Link>

            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              className="cursor-pointer flex h-8 w-8 items-center justify-center rounded-full border border-[#E4D8C6] bg-[#FCF9F3] text-[#6E6154] transition-colors hover:border-[#C85A32] hover:text-[#A94723]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <section className="flex flex-col gap-6 pt-7 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <h1 className="font-serif text-[2.4rem] leading-[1.05] font-normal tracking-[-0.02em] text-[#211B16] sm:text-[3.05rem]">
              {greeting}, <em className="italic text-[#A94723]">{firstName}.</em>
            </h1>
            <p className="mt-3 text-[13.5px] text-[#63574B]">
              {keptCount} of {profile.rituals.length} gentle rituals kept today.
              <span className="mx-1.5 text-[#C3B5A2]">·</span>+{growthLogged} total growth logged.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="rounded-2xl border border-[#E7DCCB] bg-[#FCF9F3]/95 px-4 py-3.5 shadow-[0_14px_30px_-24px_rgba(33,27,22,0.45)] lg:min-w-[322px]"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#6E6154]">
                7-Day Rhythm
              </span>
              <span className="text-[10px] text-[#756552]">Grace days never reset</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              {profile.weekDots.map((dot, index) => {
                if (dot === 'active') {
                  return (
                    <span
                      key={`${dot}-${index}`}
                      title="Ritual kept"
                      className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#211B16] text-[#F6F1E7]"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  )
                }
                if (dot === 'today') {
                  return (
                    <span
                      key={`${dot}-${index}`}
                      title="Today"
                      className="flex h-[26px] w-[26px] items-center justify-center rounded-full border-[1.5px] border-[#C85A32] font-mono text-[10px] text-[#A94723]"
                    >
                      T
                    </span>
                  )
                }
                if (dot === 'grace') {
                  return (
                    <span
                      key={`${dot}-${index}`}
                      title="Grace day"
                      className="flex h-[26px] w-[26px] items-center justify-center rounded-full border border-dashed border-[#C85A32]/45"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A94723]/60" />
                    </span>
                  )
                }
                return (
                  <span
                    key={`${dot}-${index}`}
                    title="Upcoming"
                    className="h-[26px] w-[26px] rounded-full border border-[#DCD1C0]"
                  />
                )
              })}
            </div>
          </motion.div>
        </section>

        <div className="mt-7 grid gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
            <HexRadar
              scores={profile.scores}
              baselineScores={profile.answers.baselineScores}
              projectedScores={projectedScores}
              todayDelta={profile.todayDelta}
              anchorPillar={profile.answers.anchorPillar}
              selectedPillar={selectedPillar}
              onSelectPillar={setSelectedPillar}
              variant={hexVariant}
              onToggleVariant={() => setHexVariant((v) => (v === 'obsidian' ? 'linen' : 'obsidian'))}
              pulseKey={pulseKey}
              eyebrow="SKILLS."
              ghostLabel="Day-1 baseline"
            />

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#E7DCCB] bg-[#FCF9F3] px-4 py-2.5">
              <span className="whitespace-nowrap font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#6E6154]">
                Whole-Life Resonance
              </span>
              <div className="h-1.5 min-w-10 flex-1 overflow-hidden rounded-full bg-[#EFE7DA]">
                <div
                  className="h-full rounded-full bg-[#E8A246] transition-[width] duration-500"
                  style={{ width: `${resonance.harmonyPct}%` }}
                />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#4E4338]">
                {resonance.harmonyPct}%
              </span>
              <span className="h-4 w-px bg-[#E7DCCB]" />
              <button
                type="button"
                onClick={openKeepsake}
                className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E4D8C6] px-2.5 py-1 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#63574B] transition-colors hover:border-[#C85A32] hover:text-[#A94723]"
              >
                <Download className="h-3 w-3" />
                Keepsake
              </button>
            </div>

            </div>

            <div className="mt-6 rounded-[26px] border border-[#E7DCCB] bg-[#FCF9F3] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#6E6154]">
                  Your Marks
                </p>
                <p className="font-mono text-[10px] text-[#756552]">
                  {earnedBadgeMap.size} of {BADGE_CATALOG.length} earned · kept forever
                </p>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4">
                {BADGE_CATALOG.map((meta) => {
                  const earned = earnedBadgeMap.get(meta.id)
                  return (
                    <div key={meta.id} className="flex flex-col items-center gap-1.5 text-center">
                      <BadgeMedallion badgeId={meta.id} earned={Boolean(earned)} size="sm" />
                      <span className="font-mono text-[8.5px] leading-tight tracking-[0.12em] uppercase text-[#6E6154]">
                        {meta.title}
                      </span>
                      {earned ? (
                        <span className="text-[9px] leading-none text-[#756552]">
                          {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
                            new Date(earned.unlockedAt),
                          )}
                        </span>
                      ) : (
                        <span className="px-0.5 text-[9px] leading-tight text-[#756552]">{meta.essence}</span>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-4 border-t border-[#EFE7DA] pt-3.5">
                {archetypeInfo.next ? (
                  <>
                    <p className="text-xs text-[#63574B]">
                      Next title:{' '}
                      <span className="font-medium text-[#211B16]">{archetypeInfo.next.title}</span> —{' '}
                      {archetypeInfo.pointsToNext} avg pts to go
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EFE7DA]">
                      <div
                        className="h-full rounded-full bg-[#A94723] transition-[width] duration-500"
                        style={{ width: `${archetypeInfo.progressPct}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#63574B]">
                    Highest title reached —{' '}
                    <span className="font-medium text-[#211B16]">{archetypeInfo.current.title}</span>. Every mark
                    from here is a bonus.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 rounded-[26px] border border-[#E7DCCB] bg-[#FCF9F3] p-5">
              <div className="flex flex-wrap gap-1.5">
                {PILLAR_ORDER.map((pillar) => {
                  const meta = PILLARS[pillar]
                  const isActive = pillar === selectedPillar
                  return (
                    <button
                      key={pillar}
                      type="button"
                      onClick={() => {
                        playSoftTap(soundEnabled)
                        setSelectedPillar(pillar)
                      }}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                        isActive
                          ? 'border-[#211B16] bg-[#211B16] text-[#F6F1E7]'
                          : 'border-[#E4D8C6] bg-[#FCF9F3] text-[#6E6154] hover:border-[#C85A32]'
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: isActive ? meta.obsidianColor : meta.linenColor }}
                      />
                      {meta.shortLabel}
                    </button>
                  )
                })}
              </div>

              <p className="mt-4 font-serif text-[15px] leading-relaxed italic text-[#3B3128]">
                &ldquo;{selectedMeta.mentorInsight}&rdquo;
              </p>

              <div className="mt-4 border-t border-[#EFE7DA] pt-4">
                <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#6E6154]">
                  Log an unplanned {selectedMeta.shortLabel} win
                </p>
                <div className="mt-2.5 space-y-2">
                  {selectedMeta.quickWins.map((win) => (
                    <button
                      key={win.id}
                      type="button"
                      onClick={() => logQuickWin(selectedPillar, win.title, win.xp)}
                      className="cursor-pointer flex w-full items-center justify-between gap-3 rounded-xl border border-[#EADDCA] bg-[#FFFDF9] px-3 py-2 text-left text-[12.5px] text-[#3B3128] transition-colors hover:border-[#C85A32] hover:bg-[#FDF6EF]"
                    >
                      <span className="truncate">{win.title}</span>
                      <span className="shrink-0 font-mono text-[10.5px] text-[#A94723]">
                        +{String(win.xp).padStart(2, '0')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {profile.loggedMoments.length > 0 && (
                <div className="mt-4 border-t border-[#EFE7DA] pt-3">
                  <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#756552]">
                    Logged today
                  </p>
                  <div className="mt-1.5 space-y-1">
                    {profile.loggedMoments.slice(0, 4).map((moment) => (
                      <div
                        key={moment.id}
                        className="flex items-center justify-between gap-3 text-[11px] text-[#6E6154]"
                      >
                        <span className="truncate">{moment.title}</span>
                        <span className="shrink-0 font-mono text-[9.5px] text-[#756552]">
                          {moment.timeLabel} · +{moment.xp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex rounded-full bg-[#EDE4D5] p-1">
                <button
                  type="button"
                  onClick={() => setTab('today')}
                  aria-pressed={tab === 'today'}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                    tab === 'today'
                      ? 'bg-[#211B16] font-semibold text-[#F6F1E7]'
                      : 'text-[#6E6154] hover:text-[#211B16]'
                  }`}
                >
                  Today {keptCount}/{profile.rituals.length}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('reflect')}
                  aria-pressed={tab === 'reflect'}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                    tab === 'reflect'
                      ? 'bg-[#211B16] font-semibold text-[#F6F1E7]'
                      : 'text-[#6E6154] hover:text-[#211B16]'
                  }`}
                >
                  Reflect
                  {!profile.dayClosed && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#A94723]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('evidence')}
                  aria-pressed={tab === 'evidence'}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                    tab === 'evidence'
                      ? 'bg-[#211B16] font-semibold text-[#F6F1E7]'
                      : 'text-[#6E6154] hover:text-[#211B16]'
                  }`}
                >
                  Evidence
                </button>
              </div>
              <span className="hidden font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#756552] sm:block">
                Action &amp; Focus Desk
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-[#E5B8AD] bg-[#FDF1EE] px-3.5 py-2.5 text-xs text-[#A33622]"
              >
                {error}
              </div>
            )}

            {tab === 'evidence' ? (
              <div className="mt-3 rounded-[28px] border border-[#E7DCCB] bg-[#FCF9F3] p-5 shadow-[0_22px_48px_-34px_rgba(33,27,22,0.4)] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#A94723]">
                      Why this score?
                    </p>
                    <h2 className="mt-1.5 font-serif text-[1.55rem] font-normal leading-snug text-[#211B16]">
                      {selectedMeta.label} evidence
                    </h2>
                    <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-[#6E6154]">
                      Meridian weighs kept rituals, logged wins, quests, sealed reflections, and
                      rhythm. Open or closed rituals appear honestly as supporting or counter
                      signals.
                    </p>
                  </div>
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#E4D8C6] bg-[#FFFDF9] px-3 py-1.5 text-[11px] font-medium text-[#63574B]">
                    <input
                      type="checkbox"
                      checked={evidenceShareView}
                      onChange={(event) => setEvidenceShareView(event.target.checked)}
                      className="h-4 w-4 accent-[#A94723]"
                      aria-label="Share view: hide personal evidence details"
                    />
                    <ShieldCheck className="h-3.5 w-3.5 text-[#A94723]" aria-hidden="true" />
                    Share view
                  </label>
                </div>

                {selectedEvidence ? (
                  <>
                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#EADDCA] bg-[#FFFDF9] px-4 py-3">
                        <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#756552]">Current</p>
                        <p className="mt-1 font-mono text-2xl tabular-nums text-[#211B16]">
                          {selectedEvidence.score}
                          <span className="ml-2 text-[11px] font-medium text-[#756552]">
                            {evidenceDelta >= 0 ? '+' : ''}
                            {evidenceDelta} vs Day 1
                          </span>
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#EADDCA] bg-[#FFFDF9] px-4 py-3">
                        <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#756552]">Confidence</p>
                        <p className="mt-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase ${confidenceStyles(selectedEvidence.confidence)}`}
                          >
                            {selectedEvidence.confidence} · {selectedEvidence.confidenceScore}/100
                          </span>
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#EADDCA] bg-[#FFFDF9] px-4 py-3">
                        <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#756552]">Latest proof</p>
                        <p className="mt-1 text-[13px] font-medium text-[#211B16]">
                          {evidenceShareView ? 'Hidden in share view' : formatEvidenceDate(selectedEvidence.latestActivityAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EFE7DA]" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-[#A94723] transition-[width] duration-500"
                        style={{ width: `${selectedEvidence.confidenceScore}%` }}
                      />
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                      <section aria-labelledby="supporting-evidence-title">
                        <h3 id="supporting-evidence-title" className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#211B16]">
                          <Scale className="h-3.5 w-3.5 text-[#A94723]" aria-hidden="true" />
                          Supporting evidence
                          <span className="font-normal normal-case tracking-normal text-[#756552]">
                            {evidenceShareView ? 'hidden' : `${selectedEvidence.supporting.length} recent items`}
                          </span>
                        </h3>
                        {evidenceShareView ? (
                          <p className="mt-3 rounded-xl bg-[#F7F1E6] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#63574B]">
                            Personal activity details are hidden in share view. Scores, confidence,
                            and methodology remain visible.
                          </p>
                        ) : selectedEvidence.supporting.length ? (
                          <ul className="mt-3 space-y-2.5">
                            {selectedEvidence.supporting.map((item) => (
                              <EvidenceItemRow key={item.id} item={item} shareView={false} />
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-3 text-[12.5px] leading-relaxed text-[#756552]">
                            No supporting activity yet for this pillar. A kept ritual or logged win
                            will appear here.
                          </p>
                        )}
                      </section>

                      <section aria-labelledby="counter-evidence-title">
                        <h3 id="counter-evidence-title" className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#211B16]">
                          <Scale className="h-3.5 w-3.5 text-[#756552]" aria-hidden="true" />
                          Counter-evidence
                          <span className="font-normal normal-case tracking-normal text-[#756552]">
                            {evidenceShareView ? 'hidden' : `${selectedEvidence.counter.length} recent items`}
                          </span>
                        </h3>
                        {evidenceShareView ? (
                          <p className="mt-3 rounded-xl bg-[#F7F1E6] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#63574B]">
                            Counter-evidence counts are hidden with the private activity details.
                          </p>
                        ) : selectedEvidence.counter.length ? (
                          <ul className="mt-3 space-y-2.5">
                            {selectedEvidence.counter.map((item) => (
                              <EvidenceItemRow key={item.id} item={item} shareView={false} />
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-3 text-[12.5px] leading-relaxed text-[#756552]">
                            Nothing is currently counting against this pillar.
                          </p>
                        )}
                      </section>
                    </div>

                    <details className="mt-6 rounded-2xl border border-[#EADDCA] bg-[#FFFDF9] px-4 py-3">
                      <summary className="cursor-pointer text-[13px] font-medium text-[#211B16]">
                        How confidence is calculated
                      </summary>
                      <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-[#63574B]">
                        <p>
                          Confidence rises with repeated, varied, pillar-specific proof and falls
                          when evidence is sparse, one-sided, or old. Recent activity counts most;
                          older proof gradually counts less.
                        </p>
                        <p>
                          Sealed reflections contribute only their date, mood, completion count,
                          and XP — never the reflection text itself. Share view hides personal
                          activity labels and dates while preserving scores, confidence, and this
                          methodology.
                        </p>
                      </div>
                    </details>
                  </>
                ) : (
                  <p className="mt-5 rounded-xl bg-[#F7F1E6] px-4 py-3 text-[13px] leading-relaxed text-[#63574B]">
                    Evidence will appear here once Meridian has activity for the selected pillar.
                  </p>
                )}
              </div>
            ) : tab === 'today' ? (
              <div className="mt-3 rounded-[28px] border border-[#E7DCCB] bg-[#FCF9F3] p-5 shadow-[0_22px_48px_-34px_rgba(33,27,22,0.4)] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#A94723]">
                      Today&apos;s Rituals · Tap to expand your hex
                    </p>
                    <h2 className="mt-1.5 font-serif text-[1.55rem] leading-snug font-normal text-[#211B16]">
                      {keptCount === profile.rituals.length
                        ? 'Every small promise kept.'
                        : 'Three small promises worth keeping'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingRitual((v) => !v)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E4D8C6] bg-[#FCF9F3] px-3 py-1.5 text-[11px] font-medium text-[#4E4338] transition-colors hover:border-[#A94723] hover:text-[#211B16]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add ritual
                  </button>
                </div>

                <div
                  className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EFE7DA]"
                  role="progressbar"
                  aria-valuenow={keptCount}
                  aria-valuemin={0}
                  aria-valuemax={profile.rituals.length}
                  aria-label="Rituals kept today"
                >
                  <div
                    className="h-full rounded-full bg-[#A94723] transition-[width] duration-500"
                    style={{
                      width: `${profile.rituals.length ? (keptCount / profile.rituals.length) * 100 : 0}%`,
                    }}
                  />
                </div>

                {addingRitual && (
                  <div className="mt-4 rounded-2xl border border-dashed border-[#D9CAB4] bg-[#FFFDF9] p-3">
                    <label
                      htmlFor="new-ritual"
                      className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#6E6154]"
                    >
                      Your own small promise
                    </label>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input
                        id="new-ritual"
                        value={newRitualTitle}
                        onChange={(e) => setNewRitualTitle(e.target.value.slice(0, 160))}
                        placeholder="e.g. Ten slow minutes with a book"
                        className="min-w-0 flex-1 rounded-xl border border-[#DFD2BE] bg-[#FCF9F3] px-3 py-2 text-[12.5px] text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:outline-none"
                      />
                      <select
                        value={newRitualPillar}
                        onChange={(e) => setNewRitualPillar(e.target.value as PillarId)}
                        aria-label="Pillar"
                        className="rounded-xl border border-[#DFD2BE] bg-[#FCF9F3] px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#4E4338] focus:border-[#C85A32] focus:outline-none"
                      >
                        {PILLAR_ORDER.map((pillar) => (
                          <option key={pillar} value={pillar}>
                            {PILLARS[pillar].shortLabel}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={addRitual}
                        className="cursor-pointer rounded-xl bg-[#211B16] px-3.5 py-2 text-[11px] font-medium text-[#F6F1E7] transition-colors hover:bg-[#A94723]"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 space-y-2.5">
                  {profile.rituals.map((ritual) => {
                    const meta = PILLARS[ritual.pillar]
                    return (
                      <div
                        key={ritual.id}
                        className={`rounded-2xl border p-3.5 transition-colors ${
                          ritual.completed
                            ? 'border-[#D9A679]/70 bg-[#FBF3EA]'
                            : 'border-[#EADDCA] bg-[#FFFDF9]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleRitual(ritual.id)}
                            aria-pressed={ritual.completed}
                            aria-label={
                              ritual.completed
                                ? `Mark ${ritual.title} as not done`
                                : `Mark ${ritual.title} as done`
                            }
                            className={`cursor-pointer mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              ritual.completed
                                ? 'border-[#C85A32] bg-[#A94723] text-[#FCF9F3]'
                                : 'border-[#D6C8B4] bg-[#FCF9F3] text-transparent hover:border-[#C85A32]'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPillar(ritual.pillar)
                              playSoftTap(soundEnabled)
                            }}
                            className="min-w-0 flex-1 cursor-pointer text-left"
                          >
                            <span className="flex flex-wrap items-center gap-2">
                              <span
                                className="rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase"
                                style={{
                                  backgroundColor: meta.softBg,
                                  color: meta.linenColor,
                                }}
                              >
                                {meta.label} · +{String(ritual.xp).padStart(2, '0')}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[9.5px] text-[#756552]">
                                <Clock className="h-2.5 w-2.5" />
                                {ritual.minutes}m
                              </span>
                              {ritual.completed && (
                                <span className="rounded-full bg-[#A94723] px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase text-[#FCF9F3]">
                                  Kept
                                </span>
                              )}
                              {ritual.isCustom && (
                                <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#756552]">
                                  Yours
                                </span>
                              )}
                            </span>
                            <span
                              className={`mt-1.5 block text-[14.5px] font-medium leading-snug ${
                                ritual.completed ? 'text-[#6E6154]' : 'text-[#211B16]'
                              }`}
                            >
                              {ritual.title}
                            </span>
                            {ritual.subtitle && (
                              <span className="mt-1 block text-[12.5px] leading-relaxed text-[#6E6154]">
                                {ritual.subtitle}
                              </span>
                            )}
                          </button>

                          {!ritual.completed && (
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => startFocus(ritual.id)}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-[#E4D8C6] bg-[#FCF9F3] px-3 py-1 font-mono text-[10px] tracking-[0.12em] uppercase text-[#63574B] transition-colors hover:border-[#A94723] hover:text-[#A94723]"
                              >
                                <Play className="h-2.5 w-2.5" />
                                Focus
                              </button>
                              <button
                                type="button"
                                onClick={() => swapRitual(ritual.id)}
                                aria-label={`Swap ${ritual.title} for a lighter option`}
                                className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full border border-[#E4D8C6] text-[#756552] transition-colors hover:border-[#C85A32] hover:text-[#A94723]"
                              >
                                <RotateCcw className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-[28px] border border-[#E7DCCB] bg-[#FCF9F3] p-5 shadow-[0_22px_48px_-34px_rgba(33,27,22,0.4)] sm:p-6">
                <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#A94723]">
                  Evening Reflect
                </p>
                <h2 className="mt-1.5 font-serif text-[1.55rem] leading-snug font-normal text-[#211B16]">
                  How did today actually feel?
                </h2>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {MOOD_ORDER.map((mood) => (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => chooseMood(mood)}
                      aria-pressed={profile.mood === mood}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
                        profile.mood === mood
                          ? 'border-[#C85A32] bg-[#FBE9E2] text-[#A94723]'
                          : 'border-[#E4D8C6] bg-[#FCF9F3] text-[#4E4338] hover:border-[#C85A32]'
                      }`}
                    >
                      {MOOD_WEATHER[mood].label}
                    </button>
                  ))}
                </div>

                <p className="mt-3 rounded-xl bg-[#F7F1E6] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#63574B]">
                  {MOOD_WEATHER[profile.mood].mentorReply}
                </p>

                {profile.dayClosed ? (
                  <div className="mt-4 rounded-2xl border border-[#E6D9C6] bg-[#FBF6ED] p-4">
                    <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#6E6154]">
                      The day is sealed
                    </p>
                    <p className="mt-1.5 font-serif text-[15px] leading-snug italic text-[#211B16]">
                      &ldquo;{profile.eveningReflection}&rdquo;
                    </p>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label
                      htmlFor="evening-reflection"
                      className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#6E6154]"
                    >
                      One honest line about today
                    </label>
                    <textarea
                      id="evening-reflection"
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value.slice(0, 600))}
                      rows={3}
                      placeholder="What actually happened today, and what do you want to remember?"
                      className="mt-2 w-full rounded-2xl border border-[#DFD2BE] bg-[#FCF9F3] px-3.5 py-3 text-[13px] text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={sealDay}
                      className="cursor-pointer mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#211B16] px-5 py-2.5 text-[12.5px] font-medium text-[#F6F1E7] transition-colors hover:bg-[#A94723]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Seal the day
                    </button>
                  </div>
                )}

                {profile.loggedMoments.length > 0 && (
                  <div className="mt-5 border-t border-[#EFE7DA] pt-3">
                    <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#756552]">
                      Gentle wins logged today
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {profile.loggedMoments.slice(0, 6).map((moment) => (
                        <div
                          key={moment.id}
                          className="flex items-center justify-between gap-3 text-[11.5px] text-[#6E6154]"
                        >
                          <span className="truncate">{moment.title}</span>
                          <span className="shrink-0 font-mono text-[9.5px] text-[#756552]">
                            {moment.timeLabel} · +{moment.xp}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {quest && (
              <div className="mt-5 rounded-[28px] border border-[#E7DCCB] bg-[#FCF9F3] p-5 shadow-[0_18px_40px_-32px_rgba(33,27,22,0.35)]">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#211B16] text-[#F6F1E7]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#6E6154]">
                        Optional weekly brave quest
                      </p>
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] uppercase"
                        style={{
                          backgroundColor: PILLARS[quest.pillar].softBg,
                          color: PILLARS[quest.pillar].linenColor,
                        }}
                      >
                        {PILLARS[quest.pillar].shortLabel} · +{quest.xp}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-[1.15rem] leading-snug font-normal text-[#211B16]">
                      {quest.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#6E6154]">
                      {quest.description}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleQuest}
                        aria-pressed={quest.completed}
                        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                          quest.completed
                            ? 'border border-[#D9CAB4] bg-[#F1E9DB] text-[#4E4338]'
                            : 'bg-[#211B16] text-[#F6F1E7] hover:bg-[#A94723]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {quest.completed ? 'Quest kept' : `Complete (+${quest.xp})`}
                      </button>
                      <button
                        type="button"
                        onClick={swapQuest}
                        aria-label="Show another quest"
                        className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full border border-[#E4D8C6] text-[#756552] transition-colors hover:border-[#C85A32] hover:text-[#A94723]"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 rounded-[26px] border border-[#E8DCCB] bg-[#F2EADB] p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#6E6154]">
                  Your 90-day promise
                </p>
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1 font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#6E6154] transition-colors hover:text-[#A94723]"
                >
                  <Pencil className="h-2.5 w-2.5" />
                  Refine
                </Link>
              </div>
              <p className="mt-2 font-serif text-[1.18rem] leading-snug italic text-[#211B16]">
                &ldquo;I&apos;m glad we didn&apos;t give up on {profile.answers.futurePromise}&rdquo;
              </p>
            </div>

            <p className="mt-4 text-center font-mono text-[9px] tracking-[0.14em] uppercase text-[#C3B5A2]">
              {getLocalDateKey()} · Day {profile.rhythmDays} · {saving ? 'Saving your map...' : resonance.label}
            </p>
          </div>
        </div>
      </main>

      {focusRitual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#211B16]/45 px-5 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Focus timer for ${focusRitual.title}`}
            className="w-full max-w-sm rounded-[26px] border border-[#E7DCCB] bg-[#FCF9F3] p-6 text-center"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#6E6154]">
                Focus · {PILLARS[focusRitual.pillar].shortLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFocusId(null)
                  setFocusRunning(false)
                }}
                aria-label="Close focus timer"
                className="cursor-pointer rounded-full p-1 text-[#756552] transition-colors hover:text-[#211B16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mx-auto mt-3 max-w-[15rem] text-[13px] leading-snug text-[#63574B]">
              {focusRitual.title}
            </p>

            <p className="mt-4 font-mono text-[3rem] leading-none tabular-nums text-[#211B16]">
              {formatClock(focusRemaining)}
            </p>

            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setFocusRunning((r) => !r)}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#211B16] px-4 py-2 text-[12px] font-medium text-[#F6F1E7] transition-colors hover:bg-[#A94723]"
              >
                {focusRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {focusRunning ? 'Pause' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleRitual(focusRitual.id)
                  setFocusId(null)
                  setFocusRunning(false)
                }}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#E4D8C6] px-3.5 py-2 text-[12px] font-medium text-[#4E4338] transition-colors hover:border-[#C85A32] hover:text-[#211B16]"
              >
                <Check className="h-3.5 w-3.5" />
                Mark kept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
