import type { Metadata } from 'next'
import Link from 'next/link'
import BrandMark from '@/components/BrandMark'

export const metadata: Metadata = {
  title: 'Terms of Service — Meridian',
  description: 'The terms governing your use of Meridian, its accounts, content, and badges.',
}

const h2 = 'mt-10 font-serif text-2xl font-normal text-[#211B16]'
const p = 'mt-3 text-[15px] leading-relaxed text-[#4A3F34]'
const li = 'mt-1.5 text-[15px] leading-relaxed text-[#4A3F34]'

export default function TermsPage() {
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
        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A94723]">
          Meridian · Terms of Service
        </p>
        <h1 className="mt-3 font-serif text-4xl font-normal leading-tight">
          The map is a tool. <em className="italic text-[#A94723]">These are its rules.</em>
        </h1>
        <p className={p}>Last updated: December 2026</p>

        <h2 className={h2}>1. The service</h2>
        <p className={p}>
          Meridian provides a personal self-improvement experience: a six-pillar “living hex,”
          daily rituals, a weekly quest, evening reflections, titles, and badges earned as your
          scores progress. Meridian is currently offered free during beta. Features may change,
          be added, or be removed as the product develops.
        </p>

        <h2 className={h2}>2. Not medical or therapeutic advice</h2>
        <p className={p}>
          Meridian is a wellness and habit-building tool. It is not medical, psychological, or
          therapeutic advice, diagnosis, or treatment, and it is not a substitute for care from a
          qualified professional. If you are struggling, please seek appropriate professional
          support. You are responsible for how you use the service and for your own wellbeing
          while using it.
        </p>

        <h2 className={h2}>3. Accounts</h2>
        <ul className="mt-3 list-disc pl-5">
          <li className={li}>You must be at least 18 years old to create an account.</li>
          <li className={li}>Provide accurate information and keep your password secret.</li>
          <li className={li}>
            You are responsible for activity under your account. Tell us promptly if you suspect
            unauthorized access (see our Privacy Policy for contact details).
          </li>
          <li className={li}>One account per person, please.</li>
        </ul>

        <h2 className={h2}>4. Acceptable use</h2>
        <p className={p}>You agree not to:</p>
        <ul className="mt-3 list-disc pl-5">
          <li className={li}>Use the service unlawfully or to harm others.</li>
          <li className={li}>
            Attempt to access other users’ accounts or data, or probe or disrupt the service.
          </li>
          <li className={li}>
            Scrape, automate bulk account creation, or misrepresent earned progress or badges.
          </li>
          <li className={li}>Resell or redistribute the service or its content.</li>
        </ul>

        <h2 className={h2}>5. Your content</h2>
        <p className={p}>
          Your answers, reflections, and other content you enter remain yours. You grant us the
          limited permission needed to store and process that content solely to operate the
          service for you. We claim no ownership of your words.
        </p>

        <h2 className={h2}>6. Titles and badges</h2>
        <p className={p}>
          Archetype titles and badges reflect progress inside Meridian. They have no monetary
          value, cannot be transferred, and may be corrected or removed if granted in error or
          through misuse. Illustrative examples shown on the site are examples only, not promises
          of results.
        </p>

        <h2 className={h2}>7. Beta status and availability</h2>
        <p className={p}>
          During beta the service is provided “as is,” without warranties of any kind, and may
          change or be interrupted without notice. We work to keep Meridian reliable, but we do
          not guarantee uninterrupted or error-free operation.
        </p>

        <h2 className={h2}>8. Limitation of liability</h2>
        <p className={p}>
          To the maximum extent permitted by law, Meridian and its operator are not liable for
          indirect, incidental, or consequential damages arising from use of the service. Nothing
          in these terms limits liability that cannot be limited by law.
        </p>

        <h2 className={h2}>9. Ending your account</h2>
        <p className={p}>
          You may stop using Meridian at any time and request deletion of your account and data
          via the contact in our Privacy Policy. We may suspend or terminate accounts that misuse
          the service.
        </p>

        <h2 className={h2}>10. Changes and governing law</h2>
        <p className={p}>
          We may update these terms; material changes will be posted on this page with a new
          “Last updated” date. Continued use after changes take effect constitutes acceptance.
          These terms are governed by and construed in accordance with the laws applicable to
          Meridian&apos;s place of business, without regard to conflict-of-law principles.
          Questions:
          [INSERT CONTACT EMAIL].
        </p>

        <p className={`${p} mt-12 border-t border-[#E5DAC8] pt-6 text-sm text-[#6E6154]`}>
          See also our{' '}
          <Link href="/privacy" className="font-medium text-[#A94723] underline">
            Privacy Policy
          </Link>
          .
        </p>
      </main>
    </div>
  )
}
