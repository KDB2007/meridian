'use client'

import {
  Anchor,
  CalendarCheck,
  DraftingCompass,
  HeartHandshake,
  MoonStar,
  Sparkles,
  Sprout,
  Sun,
  Target,
  TreePine,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { getBadgeMeta } from '@/data/meridianData'

const ICONS: Record<string, LucideIcon> = {
  sprout: Sprout,
  sparkles: Sparkles,
  waves: Waves,
  anchor: Anchor,
  'drafting-compass': DraftingCompass,
  sun: Sun,
  'moon-star': MoonStar,
  'calendar-check': CalendarCheck,
  target: Target,
  'tree-pine': TreePine,
  'heart-handshake': HeartHandshake,
  zap: Zap,
}

const SIZES = {
  sm: { box: 'h-11 w-11', icon: 'h-[18px] w-[18px]' },
  md: { box: 'h-14 w-14', icon: 'h-6 w-6' },
  lg: { box: 'h-20 w-20', icon: 'h-9 w-9' },
} as const

interface BadgeMedallionProps {
  badgeId: string
  /** Earned = full gold-on-obsidian medallion; locked = quiet outline. */
  earned?: boolean
  size?: keyof typeof SIZES
}

/**
 * A quiet engraved-style badge medallion. Earned badges render gold on
 * obsidian; locked ones render as a faint outline so the shelf shows
 * the full journey, earned and ahead.
 */
export default function BadgeMedallion({ badgeId, earned = false, size = 'md' }: BadgeMedallionProps) {
  const meta = getBadgeMeta(badgeId)
  const Icon = (meta && ICONS[meta.icon]) || Sparkles
  const dims = SIZES[size]

  if (earned) {
    return (
      <span
        className={`relative inline-flex ${dims.box} items-center justify-center rounded-full border border-[#C9A86A]/80 bg-[#161412] text-[#E8A252] shadow-[0_10px_24px_-12px_rgba(22,20,18,0.65)]`}
        title={meta ? `${meta.title} — ${meta.essence}` : badgeId}
      >
        <span className="absolute inset-[3px] rounded-full border border-[#C9A86A]/35" aria-hidden="true" />
        <Icon className={dims.icon} aria-hidden="true" />
      </span>
    )
  }

  return (
    <span
      className={`relative inline-flex ${dims.box} items-center justify-center rounded-full border border-dashed border-[#D8CBB2] bg-[#F6F1E7] text-[#B4A68F]`}
      title={meta ? `${meta.title} — ${meta.description}` : badgeId}
      aria-label={meta ? `Locked: ${meta.title}. ${meta.description}` : badgeId}
    >
      <span className="absolute inset-[3px] rounded-full border border-[#E2D5BC]" aria-hidden="true" />
      <Icon className={`${dims.icon} opacity-50`} aria-hidden="true" />
    </span>
  )
}
