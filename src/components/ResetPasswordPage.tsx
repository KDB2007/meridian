'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react'
import BrandMark from './BrandMark'

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Those two passwords do not match yet.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          errors?: { message?: string }[]
        } | null
        setError(
          data?.errors?.[0]?.message ||
            'This reset link is invalid or has expired. Please request a new one.',
        )
        setSubmitting(false)
        return
      }
      setDone(true)
      window.setTimeout(() => router.push('/login'), 1600)
    } catch {
      setError('Connection issue while resetting your password. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F1E7] paper-grain flex flex-col">
      <header className="border-b border-[#E5DAC8]/80 bg-[#F6F1E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/">
            <BrandMark />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD2BE] bg-[#FCF9F3] px-4 py-1.5 text-xs font-medium text-[#4E4338] transition-colors hover:border-[#C85A32] hover:text-[#211B16]"
          >
            Back to sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-12 sm:px-8">
        <div className="w-full rounded-[30px] border border-[#E4D8C6] bg-[#FCF9F3] p-7 shadow-[0_22px_50px_-28px_rgba(33,27,22,0.22)] sm:p-9">
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C85A32]">
            CHOOSE A NEW PASSWORD
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-normal text-[#211B16]">
            A fresh start for your <em className="italic text-[#C85A32]">sanctuary.</em>
          </h1>

          {!token ? (
            <div className="mt-7 space-y-4">
              <div
                role="alert"
                className="rounded-xl border border-[#E5B8AD] bg-[#FDF1EE] px-4 py-3.5 text-sm leading-relaxed text-[#A33622]"
              >
                This page needs a reset link from your email. Request a new one below.
              </div>
              <Link
                href="/forgot-password"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#211B16] px-6 py-3.5 text-sm font-medium text-[#FCF9F3] transition-colors hover:bg-[#C85A32]"
              >
                Request a new reset link
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : done ? (
            <div
              role="status"
              className="mt-7 rounded-xl border border-[#D8E4C8] bg-[#F2F6E9] px-4 py-3.5 text-sm leading-relaxed text-[#4A5A2E]"
            >
              Password updated. Taking you to sign in…
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="reset-password"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#7A6D60]"
                >
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8E7F]" />
                  <input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-2xl border border-[#DFD2BE] bg-[#FAF6EE] py-3 pl-10 pr-11 text-sm text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-[#8F8274] hover:text-[#211B16]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-confirm"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#7A6D60]"
                >
                  Confirm New Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8E7F]" />
                  <input
                    id="reset-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="One more time, slowly"
                    className="w-full rounded-2xl border border-[#DFD2BE] bg-[#FAF6EE] py-3 pl-10 pr-4 text-sm text-[#211B16] placeholder:text-[#B0A393] focus:border-[#C85A32] focus:outline-none"
                  />
                </div>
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
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#211B16] px-6 py-3.5 text-sm font-medium text-[#FCF9F3] shadow-sm transition-colors hover:bg-[#C85A32] disabled:opacity-60"
              >
                {submitting ? 'Updating your password...' : 'Set new password'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
