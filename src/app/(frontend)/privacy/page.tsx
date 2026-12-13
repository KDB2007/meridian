import type { Metadata } from 'next'
import Link from 'next/link'
import BrandMark from '@/components/BrandMark'

export const metadata: Metadata = {
  title: 'Privacy Policy — Meridian',
  description:
    'What Meridian collects, why it collects it, who processes it, and how to access or delete your data.',
}

const h2 = 'mt-10 font-serif text-2xl font-normal text-[#211B16]'
const p = 'mt-3 text-[15px] leading-relaxed text-[#4A3F34]'
const li = 'mt-1.5 text-[15px] leading-relaxed text-[#4A3F34]'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F6F1E7] text-[#211B16] paper-grain">
      <header className="border-b border-[#E5DAC8]/80 bg-[#F6F1E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" aria-label="Meridian home">
            <BrandMark />
          </Link>
          <Link
            href="/login"
            className="text-xs font-medium text-[#63574B] transition-colors hover:text-[#211B16] sm:text-sm"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C85A32]">
          Meridian · Privacy Policy
        </p>
        <h1 className="mt-3 font-serif text-4xl font-normal leading-tight">
          Your map is yours. <em className="italic text-[#C85A32]">Here is exactly what we keep.</em>
        </h1>
        <p className={p}>Last updated: December 2026</p>

        <h2 className={h2}>Who we are</h2>
        <p className={p}>
          Meridian is a self-improvement web app operated by [INSERT OPERATOR NAME]. Questions
          about this policy or your data: [INSERT CONTACT EMAIL].
        </p>

        <h2 className={h2}>What we collect</h2>
        <ul className="mt-3 list-disc pl-5">
          <li className={li}>
            <strong>Account data:</strong> your email address and your password. Passwords are
            stored only as secure hashes — we cannot read them.
          </li>
          <li className={li}>
            <strong>Your answers and progress:</strong> onboarding answers (including your name,
            season, frictions, pillar scores, anchor, pace, golden window, motivation, and future
            promise), your daily rituals and completions, scores and today-deltas, logged wins,
            mood, evening reflections, weekly quest progress, earned badges and titles, and daily
            reflection entries.
          </li>
          <li className={li}>
            <strong>Usage events:</strong> functional events such as starting onboarding, viewing
            your blueprint, creating an account, signing in, completing rituals or quests, and
            sealing a day. These power your history and product improvements.
          </li>
          <li className={li}>
            <strong>Technical data:</strong> cookie-based session (an httpOnly cookie that keeps
            you signed in for up to 14 days), aggregated page-view analytics, and server logs
            (such as timestamps and error records) kept for security and debugging.
          </li>
        </ul>

        <h2 className={h2}>Why we collect it</h2>
        <p className={p}>
          Solely to operate Meridian for you: creating and securing your account, computing your
          living hex and rituals, remembering your progress across devices, sending password-reset
          emails when you request them, and understanding aggregate usage so we can improve the
          product. We do not sell personal data, and we do not use your reflections or answers for
          advertising.
        </p>

        <h2 className={h2}>Who processes it</h2>
        <p className={p}>
          We use a small set of service providers strictly to run the app:
        </p>
        <ul className="mt-3 list-disc pl-5">
          <li className={li}>
            <strong>Neon</strong> — database hosting (your account and progress data at rest).
          </li>
          <li className={li}>
            <strong>Vercel</strong> — application hosting and aggregated, privacy-respecting
            page-view analytics.
          </li>
          <li className={li}>
            <strong>Resend</strong> — sending transactional email such as password-reset links.
          </li>
        </ul>
        <p className={p}>
          Each provider processes data only on our instructions and for the purposes above. We may
          disclose information if required by law or to protect the safety and integrity of the
          service.
        </p>

        <h2 className={h2}>How long we keep it</h2>
        <p className={p}>
          While your account is active. If you ask us to delete your account, we delete your
          account data (including reflections and progress) subject to any minimal retention our
          providers need for security logs, which expire on their own schedules.
        </p>

        <h2 className={h2}>Your rights</h2>
        <p className={p}>
          You can ask us to access, correct, export, or delete your personal data at any time by
          contacting us at [INSERT CONTACT EMAIL]. We will respond within a reasonable time. You
          may also stop using the service and request deletion of your account entirely.
        </p>

        <h2 className={h2}>Security</h2>
        <p className={p}>
          Passwords are stored hashed, sessions use httpOnly cookies, traffic is encrypted in
          transit, and access to production systems is limited. No system is perfectly secure; if
          we discover a breach affecting your data, we will notify you as required by law.
        </p>

        <h2 className={h2}>Children</h2>
        <p className={p}>
          Meridian is not intended for anyone under 18. We do not knowingly collect data from
          children; please contact us if you believe a child has created an account.
        </p>

        <h2 className={h2}>Changes to this policy</h2>
        <p className={p}>
          We will post updates on this page with a new “Last updated” date. Material changes will
          be highlighted here before they take effect where reasonably possible.
        </p>

        <p className={`${p} mt-12 border-t border-[#E5DAC8] pt-6 text-sm text-[#8F8274]`}>
          See also our{' '}
          <Link href="/terms" className="font-medium text-[#C85A32] underline">
            Terms of Service
          </Link>
          .
        </p>
      </main>
    </div>
  )
}
