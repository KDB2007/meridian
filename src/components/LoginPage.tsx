'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'motion/react'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import BrandMark from './BrandMark'
import HexRadar from './HexRadar'
import { playResonantChord } from '@/utils/sound'
import type { PillarId, PillarScores } from '@/types/meridian'

const AMBIENT_SCORES: PillarScores = {
  physical: 48,
  social: 52,
  discipline: 44,
  mental: 56,
  intellect: 60,
  ambition: 54,
}

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedPillar, setSelectedPillar] = useState<PillarId>('mental')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/app/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Unable to sign in. Please check your credentials.')
        setSubmitting(false)
        return
      }
      playResonantChord(true)
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('Connection issue while signing in. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F1E7] text-[#211B16] paper-grain flex flex-col">
      <header className="border-b border-[#E5DAC8]/80 bg-[#F6F1E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/">
            <BrandMark />
          </Link>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD2BE] bg-[#FCF9F3] px-4 py-1.5 text-xs font-medium text-[#4E4338] transition-colors hover:border-[#C85A32] hover:text-[#211B16]"
          >
            New here? Draw your map
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-6"
        >
          <div className="rounded-[30px] border border-[#E4D8C6] bg-[#FCF9F3] p-7 sm:p-9 shadow-[0_22px_50px_-28px_rgba(33,27,22,0.22)]">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C85A32]">
              WELCOME BACK
            </p>
            <h1 className="mt-2.5 font-serif text-3xl sm:text-4xl leading-tight font-normal text-[#211B16]">
              Return to your <em className="italic text-[#C85A32]">sanctuary.</em>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#63574B]">
              Your Living Hex, 90-day promise, and daily rituals are right where you left them.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#7A6D60]"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8E7F]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-[#DFD2BE] bg-[#FAF6EE] py-3 pl-10 pr-4 text-sm text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:bg-[#FCF9F3] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#7A6D60]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8E7F]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-[#DFD2BE] bg-[#FAF6EE] py-3 pl-10 pr-11 text-sm text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:bg-[#FCF9F3] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8F8274] hover:text-[#211B16]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="text-right">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#A94723] underline decoration-[#C85A32]/40 underline-offset-2 hover:text-[#C85A32]"
                >
                  Forgot your password?
                </Link>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#E5B8AD] bg-[#FDF1EE] px-3.5 py-2.5 text-xs text-[#A33622]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#211B16] px-6 py-3.5 text-sm font-medium text-[#FCF9F3] shadow-sm transition-all hover:bg-[#C85A32] disabled:opacity-60"
              >
                {submitting ? 'Opening your sanctuary...' : 'Sign in to my map'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 border-t border-[#EFE7DA] pt-5 text-center text-xs text-[#6E6154]">
              Haven&apos;t drawn your living map yet?{' '}
              <Link
                href="/onboarding"
                className="font-medium text-[#C85A32] underline decoration-[#C85A32]/40 underline-offset-2 hover:text-[#A94723]"
              >
                Start the 2-minute onboarding
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="hidden lg:block lg:col-span-6"
        >
          <div className="mx-auto max-w-[390px]">
            <HexRadar
              scores={AMBIENT_SCORES}
              selectedPillar={selectedPillar}
              onSelectPillar={setSelectedPillar}
              variant="obsidian"
              eyebrow="YOUR COMPASS."
            />
            <p className="mt-4 text-center font-serif text-sm italic text-[#63574B]">
              &ldquo;Missed a day or two? Grace days hold your rhythm without ever resetting you to
              zero.&rdquo;
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
