export type PillarId =
  | 'physical'
  | 'social'
  | 'discipline'
  | 'mental'
  | 'intellect'
  | 'ambition';

export type PillarScores = Record<PillarId, number>;

export type SeasonId = 'rebuilding' | 'drifting' | 'restless' | 'juggling';
export type PaceId = 'gentle' | 'steady' | 'deep';
export type RhythmTimeId = 'morning' | 'midday' | 'evening';
export type MotivationId = 'visual' | 'gentle-nudge' | 'self-trust' | 'purpose';
export type MoodId = 'grounded' | 'clear' | 'tender' | 'fired-up' | 'foggy';
export type AtmosphereMode = 'auto' | 'morning' | 'afternoon' | 'dusk';

export interface WeeklyQuest {
  id: string;
  title: string;
  description: string;
  pillar: PillarId;
  xp: number;
  completed: boolean;
}

export interface PillarMeta {
  id: PillarId;
  label: string;
  shortLabel: string;
  obsidianColor: string;
  linenColor: string;
  softBg: string;
  tagline: string;
  mentorInsight: string;
  quickWins: {
    id: string;
    title: string;
    xp: number;
    minutes: number;
  }[];
}

export interface OnboardingAnswers {
  name: string;
  season: SeasonId;
  frictions: string[];
  baselineScores: PillarScores;
  anchorPillar: PillarId;
  pace: PaceId;
  bestTime: RhythmTimeId;
  motivation: MotivationId;
  futurePromise: string;
}

export interface DailyRitual {
  id: string;
  title: string;
  subtitle: string;
  pillar: PillarId;
  minutes: number;
  xp: number;
  completed: boolean;
  isCustom?: boolean;
}

export interface LoggedMoment {
  id: string;
  title: string;
  pillar: PillarId;
  xp: number;
  timeLabel: string;
}

export interface ArchetypeStage {
  level: number;
  title: string;
  minAverage: number;
  description: string;
  essence: string;
}

export type EvidenceConfidence = 'low' | 'medium' | 'high'
export type EvidenceStance = 'supporting' | 'counter'

export interface PillarEvidenceItem {
  id: string
  pillar: PillarId
  stance: EvidenceStance
  kind: 'ritual' | 'win' | 'reflection' | 'quest' | 'rhythm'
  label: string
  occurredAt: string
  weight: number
}

export interface PillarEvidenceSummary {
  pillar: PillarId
  score: number
  baselineScore: number
  confidence: EvidenceConfidence
  confidenceScore: number
  supportWeight: number
  counterWeight: number
  latestActivityAt?: string
  supporting: PillarEvidenceItem[]
  counter: PillarEvidenceItem[]
}

export interface EarnedBadge {
  badgeId: string
  /** ISO timestamp of when the badge was granted (server-assigned). */
  unlockedAt: string
}

export interface UserProfile {
  id?: string | number;
  email?: string;
  membershipStatus?: 'free' | 'whop_member' | 'founder';
  isPersonalized: boolean;
  answers: OnboardingAnswers;
  scores: PillarScores;
  todayDelta: PillarScores;
  rituals: DailyRitual[];
  loggedMoments: LoggedMoment[];
  weeklyQuest?: WeeklyQuest;
  dayClosed?: boolean;
  eveningReflection?: string;
  rhythmDays: number;
  weekDots: ('active' | 'grace' | 'today' | 'upcoming')[];
  mood: MoodId;
  lastActiveDate?: string;
  createdAt: string;
  /** Permanently unlocked badges, oldest first. Server-granted only. */
  badges?: EarnedBadge[];
  /** Server-derived pillar evidence; omitted from client-submitted profiles. */
  evidenceSummary?: PillarEvidenceSummary[];
}
