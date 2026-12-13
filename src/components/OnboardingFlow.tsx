'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Download,
  Eye,
  EyeOff,
  Feather,
  Lock,
  Mail,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Shuffle,
  Volume2,
  VolumeX,
} from 'lucide-react'
import BrandMark from './BrandMark'
import BadgeMedallion from './BadgeMedallion'
import HexRadar from './HexRadar'
import {
  FRICTION_OPTIONS,
  MOTIVATION_OPTIONS,
  PACE_OPTIONS,
  PILLAR_ORDER,
  PILLARS,
  PROMISE_STARTERS,
  RHYTHM_TIMES,
  SEASONS,
  compute90DayProjection,
  createProfileFromOnboarding,
  generateRitualsForAnswers,
  getArchetypeForScores,
  getOnboardingWhisper,
  synthesizeMentorLetter,
  evaluateBadgeIds,
  getBadgeMeta,
} from '@/data/meridianData'
import { downloadBlueprintKeepsake } from '@/utils/exportBlueprint'
import { playHexChime, playResonantChord, playSoftTap } from '@/utils/sound'
import type {
  DailyRitual,
  OnboardingAnswers,
  PillarId,
  SeasonId,
  UserProfile,
} from '@/types/meridian'

const DEFAULT_ANSWERS: OnboardingAnswers = {
  name: '',
  season: 'restless',
  frictions: [],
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
  futurePromise: '',
}

const TOTAL_QUESTIONS = 9

const SEASON_SCORE_PRESETS: Record<SeasonId, OnboardingAnswers['baselineScores']> = {
  rebuilding: { physical: 22, social: 26, discipline: 20, mental: 24, intellect: 34, ambition: 30 },
  drifting: { physical: 30, social: 32, discipline: 22, mental: 34, intellect: 40, ambition: 24 },
  restless: { physical: 34, social: 38, discipline: 26, mental: 32, intellect: 46, ambition: 48 },
  juggling: { physical: 26, social: 36, discipline: 42, mental: 22, intellect: 44, ambition: 46 },
}

const VALID_SEASONS = new Set<SeasonId>(['rebuilding', 'drifting', 'restless', 'juggling'])


export default function OnboardingFlow() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const seasonParam = searchParams.get('season')
  const initialSeason =
    seasonParam && VALID_SEASONS.has(seasonParam as SeasonId)
      ? (seasonParam as SeasonId)
      : undefined

  const [step, setStep] = useState<number>(1)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [signedInUser, setSignedInUser] = useState<{
    id: string | number
    email?: string
    name: string
  } | null>(null)
  const [answers, setAnswers] = useState<OnboardingAnswers>(() => {
    if (initialSeason) {
      return {
        ...DEFAULT_ANSWERS,
        season: initialSeason,
        baselineScores: SEASON_SCORE_PRESETS[initialSeason],
      }
    }
    return DEFAULT_ANSWERS
  })
  // Which questions the user has explicitly answered. Defaults in
  // `answers` are placeholders only — Continue stays gated until each
  // core question is actually picked (see canAdvance).
  const [explicit, setExplicit] = useState({
    season: Boolean(initialSeason),
    sliders: false,
    anchor: false,
    pace: false,
    bestTime: false,
    motivation: false,
  })
  const markExplicit = (
    key: 'season' | 'sliders' | 'anchor' | 'pace' | 'bestTime' | 'motivation',
  ) => setExplicit((prev) => ({ ...prev, [key]: true }))
  const [inspectedPillar, setInspectedPillar] = useState<PillarId>('physical')
  const [pulseKey, setPulseKey] = useState(0)
  const [hasCustomizedSliders, setHasCustomizedSliders] = useState(false)
  const [mobileHexExpanded, setMobileHexExpanded] = useState(false)

  // Account creation fields on Page One Blueprint Reveal
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [sealProgress, setSealProgress] = useState(0)
  const [isSealing, setIsSealing] = useState(false)
  // Per-slot swap counts on the blueprint reveal (0 = generated ritual).
  const [ritualSwapCounts, setRitualSwapCounts] = useState<Record<number, number>>({})
  const sealIntervalRef = useRef<number | null>(null)
  const trackedStartRef = useRef(false)
  const trackedRevealRef = useRef(false)

  // Check if user is already signed in (for Retake Map flow)
  useEffect(() => {
    let cancelled = false
    fetch('/api/app/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: { id: string | number; email?: string; name: string }; profile?: UserProfile } | null) => {
        if (!cancelled && data?.authenticated && data.user) {
          setSignedInUser(data.user)
          if (data.profile?.answers) {
            setAnswers((prev) => ({
              ...data.profile!.answers,
              ...(initialSeason ? { season: initialSeason } : {}),
              name: prev.name || data.profile!.answers.name,
            }))
            // Returning user already answered everything once.
            setExplicit({ season: true, sliders: true, anchor: true, pace: true, bestTime: true, motivation: true })
          }
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [initialSeason])

  // Track onboarding_started once
  useEffect(() => {
    if (trackedStartRef.current) return
    trackedStartRef.current = true
    fetch('/api/app/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'onboarding_started',
        label: initialSeason
          ? `Started 9-Q map from season: ${initialSeason}`
          : 'Started 9-Q emotional onboarding',
        metadata: { initialSeason: initialSeason ?? null },
      }),
    }).catch(() => {})
  }, [initialSeason])

  // New question starts at the top of the page (otherwise the sticky
  // header clips the heading at the previous scroll offset)
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  // Fresh ritual swaps each time the blueprint is revealed with new answers
  useEffect(() => {
    if (step === 11) setRitualSwapCounts({})
  }, [step])

  // Weaving transition (step 10) -> reveal (step 11)
  useEffect(() => {
    if (step === 10) {
      const timer = window.setTimeout(() => {
        playHexChime(soundEnabled)
        setStep(11)
      }, 1350)
      return () => window.clearTimeout(timer)
    }
  }, [step, soundEnabled])

  // Track blueprint_revealed once upon entering Step 11
  useEffect(() => {
    if (step === 11 && !trackedRevealRef.current) {
      trackedRevealRef.current = true
      fetch('/api/app/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'blueprint_revealed',
          label: `${answers.name.trim() || 'Visitor'} viewed Page One Blueprint (${answers.anchorPillar})`,
          pillar: answers.anchorPillar,
          metadata: { season: answers.season, pace: answers.pace },
        }),
      }).catch(() => {})
    }
  }, [step, answers.name, answers.anchorPillar, answers.season, answers.pace])

  useEffect(() => {
    return () => {
      if (sealIntervalRef.current) {
        window.clearInterval(sealIntervalRef.current)
      }
    }
  }, [])

  const displayName = answers.name.trim() || 'friend'
  const triggerPulse = () => setPulseKey((k) => k + 1)

  const handleSelectSeason = (season: SeasonId) => {
    playSoftTap(soundEnabled)
    markExplicit('season')
    if (!hasCustomizedSliders) {
      // Scores reset to the new season's preset — that needs a fresh
      // explicit keep/touch at Question 04.
      setExplicit((prev) => ({ ...prev, sliders: false }))
    }
    setAnswers((prev) => ({
      ...prev,
      season,
      baselineScores: hasCustomizedSliders ? prev.baselineScores : SEASON_SCORE_PRESETS[season],
    }))
    triggerPulse()
  }

  const handleToggleFriction = (id: string, pillarHint: PillarId) => {
    playSoftTap(soundEnabled)
    setAnswers((prev) => {
      const exists = prev.frictions.includes(id)
      if (exists) {
        return { ...prev, frictions: prev.frictions.filter((f) => f !== id) }
      }
      const next = prev.frictions.length >= 2 ? [prev.frictions[1], id] : [...prev.frictions, id]
      return { ...prev, frictions: next }
    })
    setInspectedPillar(pillarHint)
    triggerPulse()
  }

  const handleSliderChange = (pillar: PillarId, value: number) => {
    setHasCustomizedSliders(true)
    markExplicit('sliders')
    setInspectedPillar(pillar)
    setAnswers((prev) => ({
      ...prev,
      baselineScores: {
        ...prev.baselineScores,
        [pillar]: value,
      },
    }))
  }

  const canAdvance = (() => {
    if (step === 1) return answers.name.trim().length > 0
    if (step === 2) return explicit.season
    if (step === 3) return answers.frictions.length > 0
    if (step === 4) return explicit.sliders
    if (step === 5) return explicit.anchor
    if (step === 6) return explicit.pace
    if (step === 7) return explicit.bestTime
    if (step === 8) return explicit.motivation
    return true // step 9 (future promise) is optional
  })()

  const goNext = () => {
    if (!canAdvance) return
    playSoftTap(soundEnabled)
    if (step < TOTAL_QUESTIONS) {
      setStep((s) => s + 1)
    } else if (step === TOTAL_QUESTIONS) {
      setStep(10)
    }
  }

  const goBack = () => {
    if (step === 1) {
      router.push('/')
    } else if (step === 11) {
      setStep(TOTAL_QUESTIONS)
    } else if (step > 1) {
      setStep((s) => s - 1)
    }
  }

  // Stay honestly flat until the sliders question (Q4): before that the
  // shape is not yet known, whatever the placeholder defaults say.
  const companionScores =
    step < 4
      ? { physical: 14, social: 14, discipline: 14, mental: 14, intellect: 14, ambition: 14 }
      : answers.baselineScores

  const wovenPct = Math.round(
    ([
      answers.name.trim().length > 0,
      explicit.season,
      answers.frictions.length > 0,
      explicit.sliders,
      explicit.anchor,
      explicit.pace,
      explicit.bestTime,
      explicit.motivation,
      step >= TOTAL_QUESTIONS,
    ].filter(Boolean).length /
      TOTAL_QUESTIONS) *
      100,
  )

  // Generated rituals with any blueprint-screen swaps applied. Used both
  // for the reveal preview and for what is actually saved on seal.
  const buildPreviewRituals = (): DailyRitual[] => {
    const generated = generateRitualsForAnswers(answers)
    return generated.map((ritual, i) => {
      const alternates = PILLARS[ritual.pillar].quickWins
        .filter((w) => w.title !== ritual.title)
        .map((w) => ({
          ...ritual,
          title: w.title,
          subtitle: PILLARS[ritual.pillar].tagline,
          minutes: w.minutes,
          xp: w.xp + 2,
          completed: false,
        }))
      const pool = [ritual, ...alternates]
      return pool[(ritualSwapCounts[i] ?? 0) % pool.length]
    })
  }

  const handleSealAndSave = async () => {
    if (submitting) return
    setAuthError(null)

    // Returning signed-in user updating their map
    if (signedInUser) {
      setSubmitting(true)
      try {
        const refreshed = createProfileFromOnboarding(answers)
        refreshed.rituals = buildPreviewRituals()
        const res = await fetch('/api/app/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile: refreshed }),
        })
        if (!res.ok) {
          setAuthError('Could not update your map right now. Please try again.')
          setSubmitting(false)
          setSealProgress(0)
          return
        }
        playResonantChord(soundEnabled)
        router.push('/dashboard')
        router.refresh()
      } catch {
        setAuthError('Connection issue while updating your map.')
        setSubmitting(false)
        setSealProgress(0)
      }
      return
    }

    // New member signing up right on Page One
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Enter your email above so we can save your Living Blueprint.')
      setSealProgress(0)
      return
    }
    if (password.length < 8) {
      setAuthError('Choose a password with at least 8 characters to seal Page One.')
      setSealProgress(0)
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/app/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          answers,
          rituals: buildPreviewRituals(),
        }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Could not save your account. Please try again.')
        setSubmitting(false)
        setSealProgress(0)
        return
      }
      playResonantChord(soundEnabled)
      router.push('/dashboard')
      router.refresh()
    } catch {
      setAuthError('Connection issue while saving your blueprint. Please try again.')
      setSubmitting(false)
      setSealProgress(0)
    }
  }

  const startHoldSeal = () => {
    if (submitting) return
    if (!signedInUser) {
      if (!email.trim() || password.length < 8) {
        void handleSealAndSave()
        return
      }
    }
    setIsSealing(true)
    const startedAt = Date.now()
    const duration = 820
    if (sealIntervalRef.current) {
      window.clearInterval(sealIntervalRef.current)
    }
    sealIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt
      const pct = Math.min(100, Math.round((elapsed / duration) * 100))
      setSealProgress(pct)
      if (pct >= 100) {
        if (sealIntervalRef.current) {
          window.clearInterval(sealIntervalRef.current)
          sealIntervalRef.current = null
        }
        setIsSealing(false)
        void handleSealAndSave()
      }
    }, 16)
  }

  const cancelHoldSeal = () => {
    if (submitting) return
    setIsSealing(false)
    if (sealIntervalRef.current) {
      window.clearInterval(sealIntervalRef.current)
      sealIntervalRef.current = null
    }
    setSealProgress(0)
  }

  const liveWhisper = getOnboardingWhisper(step, answers)

  // Weaving Atmospheric Screen (Step 10)
  if (step === 10) {
    return (
      <div className="min-h-screen bg-[#F6F1E7] text-[#211B16] paper-grain flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="max-w-md"
        >
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#161412] shadow-xl">
            <motion.svg
              viewBox="0 0 64 64"
              className="h-12 w-12"
              fill="none"
              animate={{ rotate: [0, 60] }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
            >
              <polygon
                points="32,6 54.5,19 54.5,45 32,58 9.5,45 9.5,19"
                stroke="#F6F1E7"
                strokeOpacity="0.28"
                strokeWidth="1.8"
              />
              <motion.polygon
                points="32,14 47.5,23 47.5,41 32,50 16.5,41 16.5,23"
                fill="#C85A32"
                fillOpacity="0.28"
                stroke="#E8A252"
                strokeWidth="2"
                initial={{ scale: 0.5, opacity: 0.2 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.9 }}
                style={{ transformOrigin: '32px 32px' }}
              />
              <circle cx="32" cy="32" r="4" fill="#2EE59D" />
            </motion.svg>
          </div>

          <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#A94723]">
            WEAVING YOUR BLUEPRINT
          </p>
          <h2 className="mt-3 font-serif text-3xl text-[#211B16]">
            Drawing {displayName}&apos;s living shape...
          </h2>
          <p className="mt-2.5 text-sm text-[#63574B]">
            Pairing your six-pillar baseline with your 90-day promise and Day-1 rituals.
          </p>
        </motion.div>
      </div>
    )
  }

  // Emotional Payoff: Living Blueprint Reveal + Save & Seal Page One (Step 11)
  if (step === 11) {
    const mentorLetter = synthesizeMentorLetter(answers)
    const previewRituals = buildPreviewRituals()
    const { current: archetype } = getArchetypeForScores(answers.baselineScores)
    const earnedPreviewBadges = evaluateBadgeIds(createProfileFromOnboarding(answers))
    const anchorMeta = PILLARS[answers.anchorPillar]
    const projectedScores = compute90DayProjection(
      answers.baselineScores,
      answers.anchorPillar,
      answers.pace,
    )
    const todayStamp = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date())

    return (
      <div className="min-h-screen bg-[#F6F1E7] text-[#211B16] paper-grain pb-16">
        <header className="border-b border-[#E5DAC8]/80 bg-[#F6F1E7]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <BrandMark onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSoftTap(soundEnabled)
                  downloadBlueprintKeepsake({
                    name: displayName,
                    scores: answers.baselineScores,
                    anchorPillar: answers.anchorPillar,
                    futurePromise:
                      answers.futurePromise.trim() ||
                      'building the quiet confidence that comes from keeping my word.',
                    subtitle: `PAGE ONE · ${todayStamp.toUpperCase()}`,
                  })
                }}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#DFD2BE] bg-[#FCF9F3] px-3 py-1.5 text-xs font-medium text-[#4E4338] transition-colors hover:border-[#C85A32] hover:text-[#211B16]"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save keepsake</span>
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                title={soundEnabled ? 'Mute studio audio' : 'Enable studio audio'}
                className="cursor-pointer rounded-full border border-[#DFD2BE] bg-[#FCF9F3] p-2 text-[#63574B] hover:text-[#211B16]"
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={goBack}
                className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-[#63574B] hover:text-[#211B16]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Adjust
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD1BC] bg-[#FCF9F3] px-3.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase text-[#A94723]">
              <Sparkles className="h-3 w-3" />
              PAGE ONE · EDITION 01 · BEGUN {todayStamp.toUpperCase()}
            </span>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-[#211B16] sm:text-5xl">
              Welcome to your map, <em className="italic text-[#A94723]">{displayName}.</em>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#63574B]">
              Starting Archetype:{' '}
              <span className="font-mono font-semibold tracking-wider text-[#211B16]">
                LVL {String(archetype.level).padStart(2, '0')} · {archetype.title}
              </span>{' '}
              — {archetype.essence}
            </p>
            {earnedPreviewBadges.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6E6154]">
                  Your first marks
                </span>
                {earnedPreviewBadges.map((id) => (
                  <span key={id} className="inline-flex items-center gap-2">
                    <BadgeMedallion badgeId={id} earned size="sm" />
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#211B16]">
                      {getBadgeMeta(id)?.title}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5 lg:sticky lg:top-24"
            >
              <HexRadar
                scores={answers.baselineScores}
                projectedScores={projectedScores}
                selectedPillar={inspectedPillar}
                onSelectPillar={(p) => {
                  playSoftTap(soundEnabled)
                  setInspectedPillar(p)
                }}
                anchorPillar={answers.anchorPillar}
                variant="obsidian"
                eyebrow={`${displayName.toUpperCase()}'S HEX.`}
              />
              <p className="mt-3 text-center font-mono text-[11px] text-[#6E6154]">
                Toggle <strong className="text-[#211B16]">Today / 90 Days</strong> above to see your
                steady pace compound
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="space-y-6 lg:col-span-7"
            >
              {/* Personal Mentor Mirror */}
              <div className="rounded-[26px] border border-[#E4D8C6] bg-[#FCF9F3] p-6 sm:p-7 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A94723]">
                    A NOTE FROM YOUR MENTOR
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider"
                    style={{
                      backgroundColor: anchorMeta.softBg,
                      color: anchorMeta.linenColor,
                    }}
                  >
                    Anchor: {anchorMeta.shortLabel}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-2xl leading-snug text-[#211B16]">
                  {mentorLetter.headline}
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#52463B]">
                  {mentorLetter.body}
                </p>
                <div className="mt-4 rounded-2xl border border-[#EDE2D0] bg-[#F6F1E7] px-4 py-3.5">
                  <p className="font-serif text-[15px] italic leading-relaxed text-[#211B16]">
                    {mentorLetter.focusNote}
                  </p>
                </div>
              </div>

              {/* Tailored Day-1 Rituals */}
              <div className="rounded-[26px] border border-[#E4D8C6] bg-[#FCF9F3] p-6 sm:p-7 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#6E6154]">
                      TAILORED TO YOUR PACE
                    </p>
                    <h3 className="mt-1 font-serif text-xl text-[#211B16]">
                      Your Day-1 Gentle Ritual Trio
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#63574B]">
                    {previewRituals.reduce((s, r) => s + r.minutes, 0)} min total
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#6E6154]">
                  Use Swap on any ritual to try a different fit — your three picks are what gets
                  saved.
                </p>

                <div className="mt-4 space-y-3">
                  {previewRituals.map((ritual, ritualIndex) => {
                    const meta = PILLARS[ritual.pillar]
                    return (
                      <div
                        key={ritual.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-[#ECE2D3] bg-[#F9F5ED] p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: meta.linenColor }}
                            />
                            <span
                              className="font-mono text-[10px] font-semibold tracking-[0.15em] uppercase"
                              style={{ color: meta.linenColor }}
                            >
                              {meta.label} · +{String(ritual.xp).padStart(2, '0')}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium text-[#211B16]">{ritual.title}</p>
                          <p className="mt-0.5 text-xs text-[#6E6154]">{ritual.subtitle}</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF9F3] border border-[#E6DAC8] px-2.5 py-1 font-mono text-[10px] text-[#63574B]">
                            <Clock className="h-2.5 w-2.5" />
                            {ritual.minutes}m
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              playSoftTap(soundEnabled)
                              setRitualSwapCounts((prev) => ({
                                ...prev,
                                [ritualIndex]: (prev[ritualIndex] ?? 0) + 1,
                              }))
                            }}
                            aria-label={`Swap the ${meta.label} ritual for another option`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E6DAC8] bg-[#FCF9F3] px-2.5 py-1 text-xs font-medium text-[#63574B] transition-colors hover:border-[#C85A32] hover:text-[#211B16]"
                          >
                            <Shuffle className="h-3 w-3" />
                            Swap
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Embossed Save & Seal Page One Commitment Card */}
                <div className="mt-6 rounded-2xl border border-[#E2D3BC] bg-[#F3EADD] p-5 sm:p-6">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A5A3C]">
                    {signedInUser
                      ? `UPDATE PAGE ONE · SIGNED IN AS ${signedInUser.email || signedInUser.name}`
                      : 'SIGN & SAVE PAGE ONE · KEEP YOUR MAP EVERYWHERE'}
                  </p>
                  <p className="mt-1.5 font-serif text-lg italic text-[#211B16]">
                    &ldquo;Begun honestly by {displayName} on {todayStamp}.&rdquo;
                  </p>

                  {!signedInUser && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="seal-email"
                          className="block font-mono text-[10px] tracking-[0.14em] uppercase text-[#6E6154]"
                        >
                          Email
                        </label>
                        <div className="relative mt-1">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9B8E7F]" />
                          <input
                            id="seal-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value)
                              setAuthError(null)
                            }}
                            placeholder="you@example.com"
                            className="w-full rounded-xl border border-[#DDD0BC] bg-[#FCF9F3] py-2.5 pl-9 pr-3 text-sm text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="seal-password"
                          className="block font-mono text-[10px] tracking-[0.14em] uppercase text-[#6E6154]"
                        >
                          Password (8+ chars)
                        </label>
                        <div className="relative mt-1">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9B8E7F]" />
                          <input
                            id="seal-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              setAuthError(null)
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                void handleSealAndSave()
                              }
                            }}
                            placeholder="Create a private password"
                            className="w-full rounded-xl border border-[#DDD0BC] bg-[#FCF9F3] py-2.5 pl-9 pr-9 text-sm text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E6154] hover:text-[#211B16]"
                          >
                            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {authError && (
                    <div
                      role="alert"
                      className="mt-3 rounded-xl border border-[#E5B8AD] bg-[#FDF1EE] px-3.5 py-2 text-xs text-[#A33622]"
                    >
                      {authError}{' '}
                      {/exists|sign in/i.test(authError) && (
                        <Link href="/login" className="font-semibold underline">
                          Sign in here
                        </Link>
                      )}
                    </div>
                  )}

                  <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-[11px] text-[#6E6154] space-y-0.5">
                      {!signedInUser ? (
                        <>
                          <p>Syncs your Living Hex &amp; daily rituals across every device.</p>
                          <p>
                            Already have a map?{' '}
                            <Link href="/login" className="font-medium text-[#A94723] underline">
                              Sign in
                            </Link>
                          </p>
                          <p>
                            By creating an account you agree to our{' '}
                            <Link href="/terms" className="font-medium text-[#A94723] underline">
                              Terms
                            </Link>{' '}
                            and{' '}
                            <Link href="/privacy" className="font-medium text-[#A94723] underline">
                              Privacy Policy
                            </Link>
                            .
                          </p>
                        </>
                      ) : (
                        <p>Your refreshed rituals and baseline will sync immediately.</p>
                      )}
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end gap-1.5">
                      <button
                        type="button"
                        disabled={submitting}
                        onMouseDown={startHoldSeal}
                        onMouseUp={cancelHoldSeal}
                        onMouseLeave={cancelHoldSeal}
                        onTouchStart={startHoldSeal}
                        onTouchEnd={cancelHoldSeal}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            void handleSealAndSave()
                          }
                        }}
                        className="cursor-pointer relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-full bg-[#211B16] px-7 py-3.5 text-sm font-medium text-[#FCF9F3] shadow-md select-none transition-transform active:scale-[0.98] disabled:opacity-65"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 bg-[#A94723] transition-[width] duration-75"
                          style={{ width: `${sealProgress}%` }}
                        />
                        <span className="relative z-10 inline-flex items-center gap-2">
                          <Feather className="h-4 w-4" />
                          {submitting
                            ? 'Saving your sanctuary...'
                            : isSealing
                              ? `Sealing Page One... ${sealProgress}%`
                              : signedInUser
                                ? 'Hold to Seal & Update Map'
                                : 'Hold to Seal & Begin Day 1'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleSealAndSave()}
                        className="cursor-pointer text-[11px] text-[#6E6154] underline decoration-[#CBBCA6] underline-offset-2 hover:text-[#211B16]"
                      >
                        or tap here to save &amp; enter immediately
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    )
  }

  // Steps 1..9: The Nine Emotional Questions
  return (
    <div className="min-h-screen bg-[#F6F1E7] text-[#211B16] paper-grain flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#E5DAC8]/80 bg-[#F6F1E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <BrandMark
            compact
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />

          <div className="flex flex-1 max-w-md items-center gap-1.5">
            {Array.from({ length: TOTAL_QUESTIONS }, (_, i) => {
              const qNum = i + 1
              const isDone = qNum < step
              const isCurrent = qNum === step
              return (
                <div
                  key={qNum}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    isDone ? 'bg-[#A94723]' : isCurrent ? 'bg-[#211B16]' : 'bg-[#E3D7C5]'
                  }`}
                />
              )
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? 'Mute studio audio' : 'Enable studio audio'}
              className="cursor-pointer rounded-full p-1.5 text-[#6E6154] hover:bg-[#EDE4D5] hover:text-[#211B16]"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
            <span className="font-mono text-xs text-[#63574B] tabular-nums">
              {String(step).padStart(2, '0')} / {String(TOTAL_QUESTIONS).padStart(2, '0')}
            </span>
            <Link
              href="/login"
              className="hidden sm:inline text-xs text-[#6E6154] hover:text-[#211B16]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Slim Mobile Live Mini-Hex Strip */}
      <div className="mx-auto w-full max-w-6xl px-5 pt-4 sm:px-8 lg:hidden">
        <div className="rounded-2xl border border-[#2C2621] bg-[#161412] px-3.5 py-2.5 text-[#F6F1E7] shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <svg viewBox="0 0 48 48" className="h-10 w-10 shrink-0" aria-hidden="true">
                <polygon
                  points="24,4 41.3,14 41.3,34 24,44 6.7,34 6.7,14"
                  fill="none"
                  stroke="rgba(246,241,231,0.22)"
                  strokeWidth="1.2"
                />
                <polygon
                  points={PILLAR_ORDER.map((id, idx) => {
                    const ratio =
                      0.18 + (Math.max(0, Math.min(100, companionScores[id])) / 100) * 0.78
                    const rad = ((-90 + idx * 60) * Math.PI) / 180
                    return `${(24 + Math.cos(rad) * 19 * ratio).toFixed(1)},${(
                      24 +
                      Math.sin(rad) * 19 * ratio
                    ).toFixed(1)}`
                  }).join(' ')}
                  fill={`${PILLARS[inspectedPillar].obsidianColor}44`}
                  stroke={PILLARS[inspectedPillar].obsidianColor}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#CFC6B8]">
                  LIVE HEX · {wovenPct}% WOVEN
                </p>
                <p className="truncate text-xs text-[#F6F1E7]">
                  <span
                    className="font-mono font-semibold"
                    style={{ color: PILLARS[inspectedPillar].obsidianColor }}
                  >
                    {PILLARS[inspectedPillar].label}{' '}
                    {String(companionScores[inspectedPillar]).padStart(3, '0')}
                  </span>
                  {answers.name.trim() ? ` · ${answers.name.trim()}` : ''}
                </p>
                {step < 4 && (
                  <p className="mt-0.5 text-[11px] text-[#CFC6B8]">
                    Your shape takes form at Question 04
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playSoftTap(soundEnabled)
                setMobileHexExpanded((e) => !e)
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-3 py-1 font-mono text-[10px] tracking-wider uppercase text-[#E5DDD0] hover:bg-white/[0.14]"
            >
              {mobileHexExpanded ? 'Hide' : 'Preview'}
              <ChevronDown
                className={`h-3 w-3 transition-transform ${mobileHexExpanded ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          <AnimatePresence>
            {mobileHexExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3">
                  <HexRadar
                    scores={companionScores}
                    selectedPillar={inspectedPillar}
                    onSelectPillar={setInspectedPillar}
                    anchorPillar={step >= 5 ? answers.anchorPillar : undefined}
                    variant="obsidian"
                    compact
                    showReadout={step >= 2}
                    pulseKey={pulseKey}
                    eyebrow={
                      answers.name.trim() ? `${answers.name.trim().toUpperCase()}.` : 'SKILLS.'
                    }
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {step === 1 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 01 · FIRST HELLO
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.5rem]">
                    Before we draw your map—what should I call you?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    {initialSeason
                      ? `You stepped in from a season of ${
                          SEASONS.find((s) => s.id === initialSeason)?.echo
                        }. Tell me what to call you so we can make this truly yours.`
                      : 'This is your private space. A first name or nickname is plenty.'}
                  </p>

                  <div className="mt-8">
                    <input
                      type="text"
                      autoFocus
                      value={answers.name}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, name: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && canAdvance) goNext()
                      }}
                      placeholder="Type your name..."
                      className="w-full border-b-2 border-[#D7C9B4] bg-transparent pb-3 font-serif text-3xl text-[#211B16] placeholder:text-[#BFB2A0] focus:border-[#C85A32] focus:outline-none sm:text-4xl"
                    />

                    {answers.name.trim() ? (
                      <p className="mt-4 font-serif text-lg italic text-[#A94723]">
                        Good to meet you, {answers.name.trim()}. Take a slow breath—this will only
                        take two quiet minutes.
                      </p>
                    ) : null}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 02 · HONEST CHECK-IN
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    Honestly, {displayName}—what season of life does right now feel like?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    No right answer. Picking where you truly are lets your map meet you with grace.
                  </p>

                  <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                    {SEASONS.map((season) => {
                      const active = explicit.season && answers.season === season.id
                      return (
                        <button
                          key={season.id}
                          type="button"
                          onClick={() => handleSelectSeason(season.id)}
                          className={`cursor-pointer text-left rounded-2xl border p-5 transition-all ${
                            active
                              ? 'border-[#C85A32] bg-[#FCF9F3] ring-2 ring-[#C85A32]/20 shadow-sm'
                              : 'border-[#E4D8C6] bg-[#FCF9F3]/75 hover:border-[#C85A32]/50 hover:bg-[#FCF9F3]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-serif text-lg leading-snug text-[#211B16]">
                              {season.title}
                            </span>
                            <span
                              className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                active
                                  ? 'border-[#C85A32] bg-[#A94723] text-white'
                                  : 'border-[#D4C6B2]'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#63574B]">
                            {season.subtitle}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 03 · ENERGY LEAKS
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    What has been quietly draining you lately?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    Choose up to two. Naming what pulls at you makes it far easier to soften.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    {FRICTION_OPTIONS.map((item) => {
                      const selected = answers.frictions.includes(item.id)
                      const meta = PILLARS[item.pillarHint]
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToggleFriction(item.id, item.pillarHint)}
                          className={`cursor-pointer inline-flex items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-left text-sm transition-all ${
                            selected
                              ? 'border-[#211B16] bg-[#211B16] text-[#FCF9F3] shadow-sm'
                              : 'border-[#E4D8C6] bg-[#FCF9F3] text-[#3B3128] hover:border-[#C85A32]/50'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: selected ? meta.obsidianColor : meta.linenColor,
                            }}
                          />
                          <span>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-4 font-mono text-[11px] text-[#6E6154]">
                    Selected {answers.frictions.length} of 2
                  </p>
                </div>
              )}

              {step === 4 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 04 · YOUR HONEST SHAPE
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    Without judging yourself, where does each pillar feel today?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    Slide each axis and watch your living hex respond in real time. Low numbers
                    aren&apos;t flaws—they&apos;re just where the most exciting growth lives.
                  </p>

                  <div className="mt-6 space-y-4 rounded-[24px] border border-[#E4D8C6] bg-[#FCF9F3] p-5 sm:p-6">
                    {PILLAR_ORDER.map((pillarId) => {
                      const meta = PILLARS[pillarId]
                      const val = answers.baselineScores[pillarId]
                      const isFocused = inspectedPillar === pillarId
                      return (
                        <div
                          key={pillarId}
                          onMouseEnter={() => setInspectedPillar(pillarId)}
                          className={`rounded-xl px-3 py-2 transition-colors ${
                            isFocused ? 'bg-[#F6F1E7]' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: meta.linenColor }}
                              />
                              <span className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[#211B16]">
                                {meta.label}
                              </span>
                              <span className="hidden sm:inline text-xs text-[#6E6154]">
                                · {meta.tagline.split('.')[0]}
                              </span>
                            </div>
                            <span
                              className="font-mono text-sm font-semibold tabular-nums"
                              style={{ color: meta.linenColor }}
                            >
                              {String(val).padStart(3, '0')}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={8}
                            max={85}
                            value={val}
                            onChange={(e) => handleSliderChange(pillarId, Number(e.target.value))}
                            className="meridian-slider mt-2.5 w-full"
                            style={{ '--slider-accent': meta.linenColor } as React.CSSProperties}
                            aria-label={`${meta.shortLabel} starting rating`}
                          />
                        </div>
                      )
                    })}
                  </div>

                  {!explicit.sliders && (
                    <button
                      type="button"
                      onClick={() => markExplicit('sliders')}
                      className="mt-4 cursor-pointer rounded-full border border-[#C85A32]/50 bg-[#FCF9F3] px-4 py-2 text-sm font-medium text-[#A94723] transition-colors hover:border-[#C85A32]"
                    >
                      These feel right — keep them as-is
                    </button>
                  )}
                </div>
              )}

              {step === 5 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 05 · YOUR 30-DAY ANCHOR
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    If just <em className="italic text-[#A94723]">one</em> pillar felt noticeably
                    stronger in 30 days, which would lift everything else?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    Trying to overhaul all six at once leads to burnout. Pick one anchor—we&apos;ll
                    revolve your first rituals around it.
                  </p>

                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {PILLAR_ORDER.map((pillarId) => {
                      const meta = PILLARS[pillarId]
                      const selected = explicit.anchor && answers.anchorPillar === pillarId
                      return (
                        <button
                          key={pillarId}
                          type="button"
                          onClick={() => {
                            playSoftTap(soundEnabled)
                            setAnswers((prev) => ({ ...prev, anchorPillar: pillarId }))
                            markExplicit('anchor')
                            setInspectedPillar(pillarId)
                            triggerPulse()
                          }}
                          className={`cursor-pointer text-left rounded-2xl border p-4 transition-all ${
                            selected
                              ? 'border-[#211B16] bg-[#161412] text-[#F6F1E7] shadow-md'
                              : 'border-[#E4D8C6] bg-[#FCF9F3] text-[#211B16] hover:border-[#C85A32]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="font-mono text-xs font-semibold tracking-[0.16em] uppercase"
                              style={{
                                color: selected ? meta.obsidianColor : meta.linenColor,
                              }}
                            >
                              {meta.label}
                            </span>
                            <span
                              className={`font-mono text-[11px] ${
                                selected ? 'text-[#CFC6B8]' : 'text-[#6E6154]'
                              }`}
                            >
                              NOW {String(answers.baselineScores[pillarId]).padStart(3, '0')}
                            </span>
                          </div>
                          <p
                            className={`mt-2 text-xs leading-relaxed ${
                              selected ? 'text-[#D6CEC2]' : 'text-[#63574B]'
                            }`}
                          >
                            {meta.tagline}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 06 · YOUR HONEST PACE
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    How much space can you realistically protect—even on a messy Tuesday?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    We calibrate your three daily rituals to this exact rhythm so showing up feels
                    doable, never daunting.
                  </p>

                  <div className="mt-7 space-y-3.5">
                    {PACE_OPTIONS.map((opt) => {
                      const active = explicit.pace && answers.pace === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            playSoftTap(soundEnabled)
                            setAnswers((prev) => ({ ...prev, pace: opt.id }))
                            markExplicit('pace')
                          }}
                          className={`cursor-pointer w-full text-left rounded-2xl border p-5 transition-all flex items-center justify-between gap-4 ${
                            active
                              ? 'border-[#C85A32] bg-[#FCF9F3] ring-2 ring-[#C85A32]/20 shadow-sm'
                              : 'border-[#E4D8C6] bg-[#FCF9F3]/75 hover:border-[#C85A32]/45'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-serif text-xl text-[#211B16]">{opt.title}</span>
                              <span className="rounded-full bg-[#EFE7DA] px-2.5 py-0.5 font-mono text-[10px] text-[#63574B]">
                                {opt.duration}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs sm:text-sm text-[#63574B]">
                              {opt.description}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#C85A32] bg-[#A94723] text-white'
                                : 'border-[#D4C6B2]'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 7 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 07 · GOLDEN WINDOW
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    When does your mind feel most open to a quiet check-in, {displayName}?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    Your rituals and greeting gently tune themselves to the light you think best in.
                  </p>

                  <div className="mt-7 grid gap-3.5 sm:grid-cols-3">
                    {RHYTHM_TIMES.map((slot) => {
                      const active = explicit.bestTime && answers.bestTime === slot.id
                      const Icon =
                        slot.id === 'morning' ? Sun : slot.id === 'midday' ? Sunset : Moon
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            playSoftTap(soundEnabled)
                            setAnswers((prev) => ({ ...prev, bestTime: slot.id }))
                            markExplicit('bestTime')
                          }}
                          className={`cursor-pointer text-left rounded-2xl border p-5 transition-all ${
                            active
                              ? 'border-[#C85A32] bg-[#FCF9F3] ring-2 ring-[#C85A32]/20 shadow-sm'
                              : 'border-[#E4D8C6] bg-[#FCF9F3]/75 hover:border-[#C85A32]/45'
                          }`}
                        >
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                              active
                                ? 'bg-[#A94723] text-[#FCF9F3]'
                                : 'bg-[#EFE7DA] text-[#63574B]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <p className="mt-4 font-serif text-lg text-[#211B16]">{slot.title}</p>
                          <p className="mt-0.5 font-mono text-[10px] tracking-wider uppercase text-[#A94723]">
                            {slot.window}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-[#63574B]">
                            {slot.description}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 8 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 08 · STAYING IN RHYTHM
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    When you stumble for a day or two, what actually brings you back?
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    Everyone misses days. Knowing what warmly pulls you back shapes how Meridian
                    speaks to you.
                  </p>

                  <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                    {MOTIVATION_OPTIONS.map((opt) => {
                      const active = explicit.motivation && answers.motivation === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            playSoftTap(soundEnabled)
                            setAnswers((prev) => ({ ...prev, motivation: opt.id }))
                            markExplicit('motivation')
                          }}
                          className={`cursor-pointer text-left rounded-2xl border p-5 transition-all ${
                            active
                              ? 'border-[#C85A32] bg-[#FCF9F3] ring-2 ring-[#C85A32]/20 shadow-sm'
                              : 'border-[#E4D8C6] bg-[#FCF9F3]/75 hover:border-[#C85A32]/45'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-serif text-lg leading-snug text-[#211B16]">
                              {opt.title}
                            </span>
                            <span
                              className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                active
                                  ? 'border-[#C85A32] bg-[#A94723] text-white'
                                  : 'border-[#D4C6B2]'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#63574B]">
                            {opt.description}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 9 && (
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                    QUESTION 09 · YOUR 90-DAY ANCHOR
                  </p>
                  <h1 className="mt-3 font-serif text-3xl leading-[1.15] text-[#211B16] sm:text-[2.35rem]">
                    One last line, {displayName}—for the version of you 90 days from now.
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-[#63574B]">
                    We&apos;ll pin this quietly inside your dashboard so you always remember why
                    you began.
                  </p>

                  <div className="mt-7 rounded-[24px] border border-[#DFD2BE] bg-[#FCF9F3] p-6 shadow-sm">
                    <label
                      htmlFor="future-promise-input"
                      className="block font-serif text-xl italic text-[#A94723]"
                    >
                      &ldquo;I&apos;m glad we didn&apos;t give up on...&rdquo;
                    </label>
                    <textarea
                      id="future-promise-input"
                      rows={3}
                      value={answers.futurePromise}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, futurePromise: e.target.value }))
                      }
                      placeholder="treating my mornings, energy, and quiet ambitions like they truly matter..."
                      className="mt-3 w-full resize-none bg-transparent font-serif text-lg leading-relaxed text-[#211B16] placeholder:text-[#BFB2A0] focus:outline-none"
                    />

                    <div className="mt-4 border-t border-[#EFE7DA] pt-4">
                      <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#6E6154]">
                        OR TAP A STARTING LINE TO MAKE IT YOURS
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {PROMISE_STARTERS.map((starter) => (
                          <button
                            key={starter}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, futurePromise: starter }))
                            }
                            className="cursor-pointer rounded-full border border-[#E4D8C6] bg-[#F6F1E7] px-3 py-1.5 text-left text-xs text-[#52463B] transition-colors hover:border-[#C85A32] hover:bg-[#FCF9F3]"
                          >
                            {starter}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {liveWhisper && (
              <motion.div
                key={`${step}-${liveWhisper}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E5D7C3] bg-[#FCF9F3]/90 px-4 py-3.5"
              >
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#A94723]" />
                <p className="font-serif text-[14.5px] italic leading-relaxed text-[#463B31]">
                  {liveWhisper}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex items-center justify-between border-t border-[#E5DAC8] pt-6">
            <button
              type="button"
              onClick={goBack}
              className="cursor-pointer inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-[#63574B] transition-colors hover:bg-[#EDE4D5] hover:text-[#211B16]"
            >
              <ArrowLeft className="h-4 w-4" />
              {step === 1 ? 'Home' : 'Back'}
            </button>

            <button
              type="button"
              disabled={!canAdvance}
              onClick={goNext}
              className={`inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium transition-all ${
                canAdvance
                  ? 'cursor-pointer bg-[#211B16] text-[#FCF9F3] shadow-sm hover:bg-[#A94723] active:scale-[0.98]'
                  : 'cursor-not-allowed bg-[#DDD2C0] text-[#9A8E80]'
              }`}
            >
              {step === TOTAL_QUESTIONS ? 'Reveal my Living Blueprint' : 'Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
          <div className="mx-auto max-w-[390px]">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#6E6154]">
                LIVE MAP PREVIEW
              </span>
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A94723]">
                {step === 1 ? 'Awakening...' : `${wovenPct}% woven`}
              </span>
            </div>

            <HexRadar
              scores={companionScores}
              selectedPillar={inspectedPillar}
              onSelectPillar={setInspectedPillar}
              anchorPillar={explicit.anchor ? answers.anchorPillar : undefined}
              variant="obsidian"
              compact
              showReadout={step >= 4}
              pulseKey={pulseKey}
              eyebrow={answers.name.trim() ? `${answers.name.trim().toUpperCase()}.` : 'SKILLS.'}
            />

            {step < 4 && (
              <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E6154]">
                Your shape takes form at Question 04
              </p>
            )}

            <div className="mt-4 rounded-2xl border border-[#E4D8C6] bg-[#FCF9F3] p-4 text-xs text-[#63574B]">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#6E6154]">
                WHAT WE&apos;RE HEARING SO FAR
              </p>
              <div className="mt-2.5 space-y-1.5">
                <p>
                  <span className="text-[#6E6154]">Name:</span>{' '}
                  <span className="font-medium text-[#211B16]">
                    {answers.name.trim() || 'Waiting for hello...'}
                  </span>
                </p>
                {explicit.season && (
                  <p>
                    <span className="text-[#6E6154]">Season:</span>{' '}
                    <span className="font-medium text-[#211B16]">
                      {SEASONS.find((s) => s.id === answers.season)?.title}
                    </span>
                  </p>
                )}
                {explicit.anchor && (
                  <p>
                    <span className="text-[#6E6154]">30-Day Anchor:</span>{' '}
                    <span
                      className="font-mono font-semibold uppercase"
                      style={{ color: PILLARS[answers.anchorPillar].linenColor }}
                    >
                      {PILLARS[answers.anchorPillar].label}
                    </span>
                  </p>
                )}
                {explicit.pace && (
                  <p>
                    <span className="text-[#6E6154]">Daily Space:</span>{' '}
                    <span className="font-medium text-[#211B16]">
                      {PACE_OPTIONS.find((p) => p.id === answers.pace)?.title} (
                      {PACE_OPTIONS.find((p) => p.id === answers.pace)?.duration})
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}
