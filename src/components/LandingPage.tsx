'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Compass,
  Flame,
  HeartHandshake,
  LogIn,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import BrandMark from './BrandMark'
import BadgeMedallion from './BadgeMedallion'
import HexRadar from './HexRadar'
import {
  ARCHETYPES,
  HUMAN_STORIES,
  PILLAR_ORDER,
  PILLARS,
  SEASONS,
  compute90DayProjection,
  BADGE_CATALOG,
} from '@/data/meridianData'
import { playHexChime, playSoftTap } from '@/utils/sound'
import type { PillarId, PillarScores, SeasonId } from '@/types/meridian'

const INITIAL_DEMO_SCORES: PillarScores = {
  physical: 34,
  social: 42,
  discipline: 28,
  mental: 46,
  intellect: 54,
  ambition: 39,
}

const ZERO_DELTA: PillarScores = {
  physical: 0,
  social: 0,
  discipline: 0,
  mental: 0,
  intellect: 0,
  ambition: 0,
}

export default function LandingPage() {
  const router = useRouter()
  const [sessionUser, setSessionUser] = useState<{ name: string } | null>(null)
  const [soundEnabled] = useState(true)
  const [demoScores, setDemoScores] = useState<PillarScores>(INITIAL_DEMO_SCORES)
  const [demoDelta, setDemoDelta] = useState<PillarScores>({ ...ZERO_DELTA, physical: 8 })
  const [selectedPillar, setSelectedPillar] = useState<PillarId>('physical')
  const [hexVariant, setHexVariant] = useState<'obsidian' | 'linen'>('obsidian')
  const [pulseKey, setPulseKey] = useState(0)
  const [activeArchetypeIdx, setActiveArchetypeIdx] = useState(2)
  const [activeStoryIdx, setActiveStoryIdx] = useState(0)
  const [storyView, setStoryView] = useState<'day45' | 'day1'>('day45')
  const [storyPillar, setStoryPillar] = useState<PillarId>(HUMAN_STORIES[0].anchorPillar)

  useEffect(() => {
    let cancelled = false
    fetch('/api/app/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.authenticated && data?.user?.name) {
          setSessionUser({ name: data.user.name })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const activeStory = HUMAN_STORIES[activeStoryIdx]
  const heroProjected = compute90DayProjection(demoScores, selectedPillar, 'steady')

  const handleSimulateRitual = () => {
    setDemoScores((prev) => ({
      ...prev,
      [selectedPillar]: Math.min(98, prev[selectedPillar] + 6),
    }))
    setDemoDelta((prev) => ({
      ...prev,
      [selectedPillar]: prev[selectedPillar] + 6,
    }))
    setPulseKey((k) => k + 1)
    playHexChime(soundEnabled)
  }

  const handleResetDemo = () => {
    setDemoScores(INITIAL_DEMO_SCORES)
    setDemoDelta({ ...ZERO_DELTA, physical: 8 })
    setPulseKey((k) => k + 1)
  }

  const handleStartWithSeason = (season?: SeasonId) => {
    playSoftTap(soundEnabled)
    router.push(season ? `/onboarding?season=${season}` : '/onboarding')
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const hasSimulated = PILLAR_ORDER.some((id) => demoScores[id] !== INITIAL_DEMO_SCORES[id])

  return (
    <div className="min-h-screen bg-[#F6F1E7] text-[#211B16] paper-grain">
      {/* Minimal Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5DAC8]/80 bg-[#F6F1E7]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 py-4 sm:px-8">
          <BrandMark onClick={scrollToTop} />

          <nav className="hidden items-center gap-8 text-sm text-[#63574B] md:flex">
            <a href="#living-hex" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              The Living Hex
            </a>
            <a href="#philosophy" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Why it feels different
            </a>
            <a href="#stories" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Example journeys
            </a>
            <a href="#archetypes" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Archetypes
            </a>
            <a href="#pricing" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {sessionUser ? (
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#211B16] px-4 py-2 text-xs font-medium text-[#FCF9F3] shadow-sm transition-colors hover:bg-[#A94723] sm:text-sm"
              >
                {sessionUser.name}&apos;s Sanctuary
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-[#63574B] transition-colors hover:bg-[#EDE4D5] hover:text-[#211B16] sm:px-3.5 sm:text-sm"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign in
                </Link>
                <Link
                  href="/onboarding"
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#A94723] px-4 py-2 text-xs font-medium text-[#FCF9F3] shadow-sm transition-all hover:bg-[#AE4A25] active:scale-[0.98] sm:text-sm"
                >
                  Begin your map
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="living-hex" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full bg-[#E8B878]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-0 h-[420px] w-[420px] rounded-full bg-[#A94723]/10 blur-3xl"
        />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-14 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pt-14 lg:pb-16">
          {/* Left Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6 xl:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD3C0] bg-[#FCF9F3] px-3.5 py-1.5 text-xs font-medium text-[#63574B] shadow-[0_1px_2px_rgba(33,27,22,0.04)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A94723]" />
              A warmer ritual for becoming · 6 life pillars, zero guilt
            </div>

            <h1 className="mt-6 font-serif text-[2.75rem] leading-[1.06] font-normal tracking-[-0.025em] text-[#211B16] sm:text-[3.65rem] xl:text-[4.15rem]">
              Become someone you&apos;re genuinely proud to{' '}
              <em className="italic font-light text-[#A94723]">come home to.</em>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C5044] sm:text-[1.08rem]">
              Most self-improvement apps treat you like a machine to optimize — until one missed
              streak makes you close them forever. Meridian starts with nine honest questions,
              reveals your living six-pillar shape, and brings you back each day to three rituals
              that compound.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => handleStartWithSeason()}
                className="cursor-pointer group inline-flex items-center gap-2.5 rounded-full bg-[#211B16] px-7 py-3.5 text-sm sm:text-[15px] font-medium text-[#FCF9F3] shadow-[0_12px_30px_-10px_rgba(33,27,22,0.45)] transition-all hover:bg-[#A94723] active:scale-[0.99]"
              >
                Draw your living map
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <Link
                href={sessionUser ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-full border border-[#D8CBB8] bg-[#FCF9F3]/90 px-6 py-3.5 text-sm sm:text-[15px] font-medium text-[#3B3128] transition-colors hover:border-[#C85A32]/50 hover:bg-[#FCF9F3]"
              >
                {sessionUser ? 'Open my dashboard' : 'Sign in to your map'}
              </Link>
            </div>

            {/* Zero-Friction Season Entry Right Inside the Hero */}
            <div className="mt-7 rounded-2xl border border-[#E5DAC8] bg-[#FCF9F3]/80 p-4 max-w-xl">
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#6E6154]">
                OR BEGIN IN ONE TAP · WHAT SEASON FEELS CLOSEST TODAY?
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SEASONS.map((season) => (
                  <button
                    key={season.id}
                    type="button"
                    onClick={() => handleStartWithSeason(season.id)}
                    className="cursor-pointer group inline-flex items-center min-h-[40px] gap-1.5 rounded-full border border-[#DFD2BE] bg-[#F6F1E7] px-3 py-1.5 text-xs font-medium text-[#3B3128] transition-all hover:border-[#C85A32] hover:bg-[#FCF9F3] hover:text-[#A94723]"
                  >
                    <span>{season.title}</span>
                    <ArrowRight className="h-3 w-3 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>


          </motion.div>

          {/* Right Interactive Living Hex Instrument */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
            className="lg:col-span-6 xl:col-span-5"
          >
            <div className="relative mx-auto max-w-[430px]">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#6E6154]">
                  03 · LEVEL UP EVERY ASPECT
                </span>
                <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#A94723]">
                  Interactive Preview
                </span>
              </div>

              <HexRadar
                scores={demoScores}
                baselineScores={INITIAL_DEMO_SCORES}
                projectedScores={heroProjected}
                selectedPillar={selectedPillar}
                onSelectPillar={(p) => {
                  playSoftTap(soundEnabled)
                  setSelectedPillar(p)
                }}
                todayDelta={demoDelta}
                variant={hexVariant}
                onToggleVariant={() =>
                  setHexVariant((v) => (v === 'obsidian' ? 'linen' : 'obsidian'))
                }
                pulseKey={pulseKey}
              />

              <div className="mt-4 rounded-2xl border border-[#E5DAC8] bg-[#FCF9F3] p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#6E6154]">
                      MENTOR WHISPER · {PILLARS[selectedPillar].label}
                    </p>
                    <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#4E4338]">
                      &ldquo;{PILLARS[selectedPillar].mentorInsight}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE7DA] pt-3">
                  <button
                    type="button"
                    onClick={handleSimulateRitual}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#211B16] px-3.5 py-1.5 text-xs font-medium text-[#FCF9F3] transition-colors hover:bg-[#A94723]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Log 5-min {PILLARS[selectedPillar].shortLabel} win (+06)
                  </button>

                  {hasSimulated ? (
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 px-2 text-xs text-[#6E6154] hover:text-[#211B16]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] text-[#6E6154]">
                      Tap any pillar on the hex
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial Storytelling Spread with Bespoke Photography */}
      <section id="philosophy" className="border-y border-[#E5DAC8] bg-[#FCF9F3] py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-[28px] border border-[#E6DAC8] bg-[#EDE4D5] shadow-[0_24px_50px_-28px_rgba(33,27,22,0.3)]">
                <Image
                  src="/editorial-morning.webp"
                  alt="Warm morning sunlight streaming over a linen journal and ceramic coffee cup on an oak desk"
                  width={1280}
                  height={1024}
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="aspect-[5/4] w-full object-cover"
                />
              </div>

              <div className="mt-4 sm:absolute sm:-bottom-6 sm:right-6 sm:mt-0 sm:max-w-[290px] rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3]/96 p-4 shadow-[0_14px_34px_-16px_rgba(33,27,22,0.22)] backdrop-blur-sm">
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A94723]">
                  DESIGNED FOR REAL TUESDAYS
                </p>
                <p className="mt-1.5 font-serif text-base italic leading-snug text-[#211B16]">
                  &ldquo;The secret to staying consistent is building a place you actually feel
                  better after opening.&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-4">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
              WHY PEOPLE STAY
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-[1.15] font-normal tracking-tight text-[#211B16] sm:text-4xl">
              Gamified enough to crave returning. Calm enough to actually trust.
            </h2>

            <div className="mt-6 space-y-5">
              <div className="flex gap-4 border-b border-[#EFE7DA] pb-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6EDE0] text-[#A94723]">
                  <HeartHandshake className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-[#211B16]">
                    Onboarding that listens, not interrogates
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#63574B]">
                    Nine honest questions about your season, energy leaks, and 90-day promise —
                    woven into your Living Blueprint before you see a single task.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 border-b border-[#EFE7DA] pb-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5F0] text-[#19875E]">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-[#211B16]">
                    Your whole life in one living shape
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#63574B]">
                    Six pillars, one shape. Every ritual and unplanned win visibly expands your
                    hex — invisible effort becomes tangible proof.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBF3E0] text-[#B87D14]">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-[#211B16]">
                    Momentum with grace days built in
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#63574B]">
                    Missing a day never flashes red or wipes your progress. Grace days keep your
                    rhythm — pick back up with a 3-minute micro-ritual.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive "Day 1 vs. Day 45" Human Stories Section */}
      <section id="stories" className="py-14 sm:py-20 border-b border-[#E5DAC8] bg-[#F6F1E7]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                DAY 01 VS. DAY 45 · ILLUSTRATED EXAMPLES
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-[1.15] font-normal text-[#211B16] sm:text-4xl">
                How three tiny daily rituals could reshape a life in six weeks.
              </h2>
              <p className="mt-3 text-sm text-[#63574B]">
                These journeys are illustrations showing how a hex can move — they are not real
                users, and the scores are not measured results.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {HUMAN_STORIES.map((story, idx) => {
                const isSelected = idx === activeStoryIdx
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => {
                      playSoftTap(soundEnabled)
                      setActiveStoryIdx(idx)
                      setStoryPillar(story.anchorPillar)
                      setStoryView('day45')
                    }}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 py-2 text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-[#211B16] text-[#FCF9F3] shadow-sm'
                        : 'border border-[#DDD0BC] bg-[#FCF9F3] text-[#5C5044] hover:border-[#C85A32]/50'
                    }`}
                  >
                    {story.chapter}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#6E6154]">
                  {activeStory.name.toUpperCase()}
                </span>
                <div className="inline-flex rounded-full border border-[#DFD2BE] bg-[#FCF9F3] p-0.5 font-mono text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      playSoftTap(soundEnabled)
                      setStoryView('day1')
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-colors ${
                      storyView === 'day1'
                        ? 'bg-[#211B16] text-[#FCF9F3]'
                        : 'text-[#6E6154] hover:text-[#211B16]'
                    }`}
                  >
                    Day 1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSoftTap(soundEnabled)
                      setStoryView('day45')
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-colors ${
                      storyView === 'day45'
                        ? 'bg-[#A94723] text-[#FCF9F3]'
                        : 'text-[#6E6154] hover:text-[#211B16]'
                    }`}
                  >
                    Day 45
                  </button>
                </div>
              </div>

              <HexRadar
                scores={storyView === 'day45' ? activeStory.day45Scores : activeStory.day1Scores}
                baselineScores={storyView === 'day45' ? activeStory.day1Scores : undefined}
                selectedPillar={storyPillar}
                onSelectPillar={setStoryPillar}
                anchorPillar={activeStory.anchorPillar}
                variant="obsidian"
                eyebrow={storyView === 'day45' ? 'DAY 45.' : 'DAY 01.'}
                ghostLabel="Day-1 shape"
              />
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[28px] border border-[#E4D8C6] bg-[#FCF9F3] p-6 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[#A94723]">
                    {activeStory.archetypeShift}
                  </span>
                  <span className="font-mono text-[11px] text-[#6E6154]">
                    Anchor: {PILLARS[activeStory.anchorPillar].shortLabel}
                  </span>
                </div>

                <blockquote className="mt-3 font-serif text-xl leading-snug italic text-[#211B16] sm:text-[1.35rem]">
                  &ldquo;{activeStory.quote}&rdquo;
                </blockquote>

                <p className="mt-3 text-xs font-medium text-[#6E6154]">
                  — {activeStory.name} · {activeStory.chapter}
                </p>

                <div className="mt-5 border-t border-[#EFE7DA] pt-5">
                  <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#6E6154]">
                    THE EXACT THREE RITUALS THAT MOVED THIS HEX
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeStory.threeRituals.map((r) => {
                      const meta = PILLARS[r.pillar]
                      return (
                        <span
                          key={r.title}
                          title={`${meta.label} · ${r.minutes} minutes`}
                          className="inline-flex items-center gap-2 rounded-full border border-[#ECE2D3] bg-[#F8F3EA] px-3 py-1.5 text-xs font-medium text-[#211B16]"
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: meta.linenColor }}
                            aria-hidden="true"
                          />
                          {r.title}
                          <span className="font-mono text-[11px] text-[#6E6154]">{r.minutes}m</span>
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Archetype Progression Showcase */}
      <section id="archetypes" className="border-b border-[#E5DAC8] bg-[#FCF9F3] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
                LIGHT GAMIFICATION · EVOLVING IDENTITY
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-[1.15] font-normal text-[#211B16] sm:text-4xl">
                Watch your title evolve as small promises become who you are.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#63574B]">
              Quiet marks of becoming — six archetype medallions earned by your hex average, plus
              small wins along the way. Once a mark is earned, it is yours forever.
            </p>
          </div>

          <div
            className="mt-8 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Archetype journey — scroll to explore all six titles"
          >
            {ARCHETYPES.map((stage, idx) => {
              const isActive = idx === activeArchetypeIdx
              return (
                <button
                  key={stage.level}
                  type="button"
                  onClick={() => setActiveArchetypeIdx(idx)}
                  className={`w-[240px] shrink-0 cursor-pointer snap-start text-left rounded-2xl border p-5 transition-all duration-200 sm:w-[260px] ${
                    isActive
                      ? 'border-[#211B16] bg-[#161412] text-[#F6F1E7] shadow-[0_18px_40px_-20px_rgba(22,20,18,0.55)] -translate-y-0.5'
                      : 'border-[#E4D9C7] bg-[#FCF9F3] text-[#211B16] hover:border-[#C85A32]/45'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em]">
                    <span className={isActive ? 'text-[#E8A252]' : 'text-[#6E6154]'}>
                      LVL {String(stage.level).padStart(2, '0')}.
                    </span>
                    <span className={isActive ? 'text-[#2EE59D]' : 'text-[#6E6154]'}>
                      AVG {String(stage.minAverage).padStart(2, '0')}+
                    </span>
                  </div>
                  <div className="mt-4">
                    <BadgeMedallion badgeId={BADGE_CATALOG[idx].id} earned={isActive} size="md" />
                  </div>
                  <p className="mt-3 font-mono text-sm font-semibold tracking-[0.14em] uppercase">
                    {stage.title}
                  </p>
                  <p
                    className={`mt-1 font-serif text-sm italic ${
                      isActive ? 'text-[#D9CBB8]' : 'text-[#A94723]'
                    }`}
                  >
                    {stage.essence}
                  </p>
                  <p
                    className={`mt-3 text-xs leading-relaxed ${
                      isActive ? 'text-[#CFC6B8]' : 'text-[#63574B]'
                    }`}
                  >
                    {stage.description}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing & FAQ */}
      <section id="pricing" className="border-b border-[#E5DAC8] bg-[#F6F1E7] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#A94723]">
            HONEST PRICING · NO SURPRISES
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-[1.15] font-normal text-[#211B16] sm:text-4xl">
            Free while Meridian is in beta.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#63574B] sm:text-base">
            Everything you see here — your living hex, daily rituals, reflections, and every mark
            you earn — is free during beta. No card required. If paid plans ever arrive, we will
            announce them clearly well before anything changes for existing accounts.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="rounded-[26px] border border-[#211B16] bg-[#161412] p-7 text-[#F6F1E7] shadow-[0_24px_50px_-24px_rgba(22,20,18,0.55)] lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#E8A252]">
                Meridian Beta
              </p>
              <p className="mt-3 font-serif text-5xl font-normal">
                $0{' '}
                <span className="align-middle font-sans text-sm text-[#CFC6B8]">while in beta</span>
              </p>
              <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-[#E8DFCF]">
                <li>· Your living hex from nine honest questions</li>
                <li>· Three daily rituals sized to your pace and season</li>
                <li>· Evening reflections and a weekly quest</li>
                <li>· Archetype titles and badges you keep forever</li>
                <li>· Your data stays yours — see our Privacy Policy</li>
              </ul>
              <Link
                href="/onboarding"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#A94723] px-6 py-3 text-sm font-medium text-[#FCF9F3] transition-colors hover:bg-[#AE4A25]"
              >
                Begin your map — free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {[
                {
                  q: 'Is Meridian really free?',
                  a: 'Yes — during beta everything is free and no payment details are collected. If paid plans are introduced later, they will be announced clearly in advance; nothing changes silently.',
                },
                {
                  q: 'What do you store about me?',
                  a: 'Your email, your password (stored hashed, never readable by us), your onboarding answers, rituals, scores and reflections, and basic usage events like completing a ritual. We never sell personal data. Full details are in our Privacy Policy.',
                },
                {
                  q: 'How much time does this take?',
                  a: 'Onboarding takes about two minutes. After that, your three daily rituals are sized to the pace you choose — gentle sparks of 5–8 minutes, a daily rhythm of 15–20, or deeper work of 30+ — and they shrink automatically on heavy days.',
                },
                {
                  q: 'Can I delete my account and data?',
                  a: 'Yes. Contact us using the details in our Privacy Policy and we will delete your account and its associated data. Badges and reflections tied to the account are removed with it.',
                },
                {
                  q: 'Is Meridian therapy or medical advice?',
                  a: 'No. Meridian is a self-improvement and habit tool. It is not a substitute for professional medical, mental-health, or therapy services — please seek qualified support if you need it.',
                },
              ].map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-[#E4D8C6] bg-[#FCF9F3] px-5 py-4"
                >
                  <summary className="cursor-pointer list-none font-serif text-[17px] text-[#211B16] [&::-webkit-details-marker]:hidden">
                    {item.q}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-[#63574B]">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Warm Closing Invitation */}
      <section className="px-5 pt-14 pb-14 sm:px-8 sm:pt-20 sm:pb-20">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-[#E2D4BF] bg-[#EDE4D5] p-7 sm:p-10 text-center relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#A94723]/15 blur-3xl"
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF9F3] px-3.5 py-1 font-mono text-[11px] tracking-[0.18em] uppercase text-[#A94723]">
              <Sparkles className="h-3 w-3" />
              Two quiet minutes
            </span>
            <h2 className="mt-4 font-serif text-3xl leading-[1.12] font-normal text-[#211B16] sm:text-[2.75rem]">
              Ready to see your honest shape?
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5C5044]">
              Answer nine thoughtful questions. Watch your six-pillar hex awaken in real time,
              seal Page One into your personal account, and return each day from any device.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-full bg-[#A94723] px-7 py-3.5 text-sm sm:text-[15px] font-medium text-[#FCF9F3] shadow-md transition-all hover:bg-[#AE4A25] active:scale-[0.98]"
              >
                Start Question 01
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-[#D4C5AE] bg-[#FCF9F3] px-6 py-3.5 text-sm font-medium text-[#3B3128] transition-colors hover:bg-white"
              >
                Sign in to existing map
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E5DAC8] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-[#6E6154] sm:flex-row sm:px-8">
          <BrandMark onClick={scrollToTop} />
          <p>Meridian · Built for warm, steady self-trust across all six pillars.</p>
          <nav className="flex items-center gap-5">
            <Link href="/privacy" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Privacy
            </Link>
            <Link href="/terms" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Terms
            </Link>
            <a href="#pricing" className="inline-flex min-h-[40px] items-center transition-colors hover:text-[#211B16]">
              Pricing & FAQ
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
