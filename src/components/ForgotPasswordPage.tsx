'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import BrandMark from './BrandMark'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      })
      if (!res.ok) {
        // Payload returns errors for malformed requests; unknown emails still
        // succeed so we never leak whether an account exists.
        const data = (await res.json().catch(() => null)) as {
          errors?: { message?: string }[]
        } | null
        setError(data?.errors?.[0]?.message || 'Something went wrong. Please try again.')
        setSubmitting(false)
        return
      }
      setSubmitted(true)
    } catch {
      setError('Connection issue. Please try again.')
    } finally {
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
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-12 sm:px-8">
        <div className="w-full rounded-[30px] border border-[#E4D8C6] bg-[#FCF9F3] p-7 shadow-[0_22px_50px_-28px_rgba(33,27,22,0.22)] sm:p-9">
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A94723]">
            FORGOT YOUR PASSWORD?
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-normal text-[#211B16]">
            We&apos;ll help you <em className="italic text-[#A94723]">back in.</em>
          </h1>

          {submitted ? (
            <div className="mt-7 space-y-4">
              <div
                role="status"
                className="rounded-xl border border-[#D8E4C8] bg-[#F2F6E9] px-4 py-3.5 text-sm leading-relaxed text-[#4A5A2E]"
              >
                If an account exists for that email, a password reset link is on its way.
                Check your inbox (and spam folder) — the link expires soon.
              </div>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#211B16] px-6 py-3.5 text-sm font-medium text-[#FCF9F3] transition-colors hover:bg-[#A94723]"
              >
                Return to sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <p className="text-sm leading-relaxed text-[#63574B]">
                Enter the email you signed up with and we&apos;ll send you a link to choose a new
                password.
              </p>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#6E6154]"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8E7F]" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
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
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#211B16] px-6 py-3.5 text-sm font-medium text-[#FCF9F3] shadow-sm transition-colors hover:bg-[#A94723] disabled:opacity-60"
              >
                {submitting ? 'Sending your reset link...' : 'Send reset link'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
