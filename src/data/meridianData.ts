import type {
  ArchetypeStage,
  DailyRitual,
  MoodId,
  MotivationId,
  OnboardingAnswers,
  PaceId,
  PillarId,
  PillarMeta,
  PillarScores,
  RhythmTimeId,
  SeasonId,
  UserProfile,
  WeeklyQuest,
} from '../types/meridian';

export const PILLAR_ORDER: PillarId[] = [
  'physical',
  'social',
  'discipline',
  'mental',
  'intellect',
  'ambition',
];

export const PILLARS: Record<PillarId, PillarMeta> = {
  physical: {
    id: 'physical',
    label: 'PHYSICAL',
    shortLabel: 'Physical',
    obsidianColor: '#2EE59D',
    linenColor: '#19875E',
    softBg: '#E6F4EE',
    tagline: 'Energy, vitality, and how your body carries your day.',
    mentorInsight:
      "Physical isn't about punishment—it's how much quiet energy you bring to the people and work you care about.",
    quickWins: [
      { id: 'pw-1', title: '10-minute sunlight walk outside', xp: 6, minutes: 10 },
      { id: 'pw-2', title: 'Full glass of water + shoulder stretch', xp: 4, minutes: 3 },
      { id: 'pw-3', title: 'Focused movement session', xp: 9, minutes: 25 },
    ],
  },
  social: {
    id: 'social',
    label: 'SOCIAL',
    shortLabel: 'Social',
    obsidianColor: '#4A9AF5',
    linenColor: '#2768B3',
    softBg: '#E8F0FA',
    tagline: 'Warmth, presence, and meaningful human connection.',
    mentorInsight:
      'One unhurried message to someone who matters builds more belonging than a hundred passive scrolls.',
    quickWins: [
      { id: 'sw-1', title: 'Send a voice note to someone you miss', xp: 6, minutes: 4 },
      { id: 'sw-2', title: 'Ask one real question & listen deeply', xp: 5, minutes: 5 },
      { id: 'sw-3', title: 'Plan a coffee or walk with a friend', xp: 7, minutes: 5 },
    ],
  },
  discipline: {
    id: 'discipline',
    label: 'DISCIPLINE',
    shortLabel: 'Discipline',
    obsidianColor: '#E95B48',
    linenColor: '#C13D2B',
    softBg: '#FBEAE6',
    tagline: 'Keeping small promises to yourself when no one is watching.',
    mentorInsight:
      'Self-trust is built in millimeters. Keeping one tiny promise today rewires how you see yourself tomorrow.',
    quickWins: [
      { id: 'dw-1', title: 'Start the hardest task for just 5 minutes', xp: 7, minutes: 5 },
      { id: 'dw-2', title: 'Phone in another room for 30 minutes', xp: 6, minutes: 30 },
      { id: 'dw-3', title: 'Reset your desk before closing the day', xp: 5, minutes: 4 },
    ],
  },
  mental: {
    id: 'mental',
    label: 'MENTAL',
    shortLabel: 'Mental',
    obsidianColor: '#F0C038',
    linenColor: '#A97B0C',
    softBg: '#FBF4E1',
    tagline: 'Emotional steadiness, stillness, and inner clarity.',
    mentorInsight:
      'A calm mind is rarely an empty mind—it is a mind that knows what deserves its weight right now.',
    quickWins: [
      { id: 'mw-1', title: 'Three slow exhales before opening your phone', xp: 5, minutes: 2 },
      { id: 'mw-2', title: 'Write 3 honest lines about how today feels', xp: 6, minutes: 5 },
      { id: 'mw-3', title: 'Step away from screens for 10 quiet minutes', xp: 7, minutes: 10 },
    ],
  },
  intellect: {
    id: 'intellect',
    label: 'INTELLECT',
    shortLabel: 'Intellect',
    obsidianColor: '#F28B3C',
    linenColor: '#C25F16',
    softBg: '#FCEEDF',
    tagline: 'Curiosity, deep reading, and sharpening how you think.',
    mentorInsight:
      'Feed your mind something slower than a headline. Ten pages of real thought changes the texture of a whole week.',
    quickWins: [
      { id: 'iw-1', title: 'Read 8 pages of a book without skimming', xp: 6, minutes: 10 },
      { id: 'iw-2', title: 'Capture one idea in your own words', xp: 5, minutes: 5 },
      { id: 'iw-3', title: 'Explore a craft or topic purely out of curiosity', xp: 8, minutes: 20 },
    ],
  },
  ambition: {
    id: 'ambition',
    label: 'AMBITION',
    shortLabel: 'Ambition',
    obsidianColor: '#9E73FF',
    linenColor: '#6940C4',
    softBg: '#F0EBFC',
    tagline: 'Courageous direction, craft, and building a meaningful future.',
    mentorInsight:
      'Healthy ambition feels warm, not frantic. It is moving one honest step closer to the life you keep imagining.',
    quickWins: [
      { id: 'aw-1', title: 'Move one needle on a long-term dream', xp: 8, minutes: 15 },
      { id: 'aw-2', title: 'Write down your next brave ask or step', xp: 5, minutes: 5 },
      { id: 'aw-3', title: 'Spend 20 mins on your craft before inbox', xp: 9, minutes: 20 },
    ],
  },
};

export const ARCHETYPES: ArchetypeStage[] = [
  {
    level: 1,
    title: 'THE STARTER',
    minAverage: 0,
    description:
      'You stepped onto the map honestly. The hardest part—beginning without pretending—is already done.',
    essence: 'First light on the trail',
  },
  {
    level: 2,
    title: 'THE SPARK',
    minAverage: 22,
    description:
      'Small daily promises are catching fire. You are proving to yourself that change does not need drama.',
    essence: 'Early quiet momentum',
  },
  {
    level: 3,
    title: 'THE STEADY',
    minAverage: 38,
    description:
      'Consistency is becoming warmer than motivation. Even imperfect days keep your shape moving forward.',
    essence: 'Rhythm over willpower',
  },
  {
    level: 4,
    title: 'THE ANCHORED',
    minAverage: 54,
    description:
      'Your habits now hold you when life gets loud. You act from calm intention instead of urgency.',
    essence: 'Grounded self-trust',
  },
  {
    level: 5,
    title: 'THE ARCHITECT',
    minAverage: 70,
    description:
      'You are shaping your weeks deliberately across body, mind, and craft—with space left for joy.',
    essence: 'Intentional design',
  },
  {
    level: 6,
    title: 'THE LUMINARY',
    minAverage: 86,
    description:
      'Balanced, generous, and deeply self-authored. Your quiet steadiness lifts the rooms you walk into.',
    essence: 'Whole-life resonance',
  },
];

export function getAverageScore(scores: PillarScores): number {
  const total = PILLAR_ORDER.reduce((sum, id) => sum + scores[id], 0);
  return Math.round(total / PILLAR_ORDER.length);
}

export function getArchetypeForScores(scores: PillarScores): {
  current: ArchetypeStage;
  next: ArchetypeStage | null;
  progressPct: number;
  pointsToNext: number;
} {
  const avg = getAverageScore(scores);
  let current = ARCHETYPES[0];
  for (const stage of ARCHETYPES) {
    if (avg >= stage.minAverage) {
      current = stage;
    }
  }
  const nextIndex = ARCHETYPES.findIndex((s) => s.level === current.level) + 1;
  const next = nextIndex < ARCHETYPES.length ? ARCHETYPES[nextIndex] : null;
  if (!next) {
    return { current, next: null, progressPct: 100, pointsToNext: 0 };
  }
  const span = Math.max(1, next.minAverage - current.minAverage);
  const progressPct = Math.min(
    100,
    Math.max(4, Math.round(((avg - current.minAverage) / span) * 100)),
  );
  const pointsToNext = Math.max(1, next.minAverage - avg);
  return { current, next, progressPct, pointsToNext };
}

/** Badge ids for the six archetype levels, in level order. */
const ARCHETYPE_BADGE_IDS = ['starter', 'spark', 'steady', 'anchored', 'architect', 'luminary'];
const ARCHETYPE_BADGE_ICONS = ['sprout', 'sparkles', 'waves', 'anchor', 'drafting-compass', 'sun'];

export interface BadgeMeta {
  id: string;
  title: string;
  essence: string;
  description: string;
  /** Key into the UI icon map in BadgeMedallion. */
  icon: string;
}

/**
 * The full badge catalog: six archetype medallions (one per title level)
 * plus six behavior marks for early wins. Badges are permanent once
 * earned — see evaluateBadgeIds + the server-side grant in the mapper.
 */
export const BADGE_CATALOG: BadgeMeta[] = [
  ...ARCHETYPES.map((stage, i) => ({
    id: ARCHETYPE_BADGE_IDS[i],
    title: stage.title,
    essence: stage.essence,
    description: stage.description,
    icon: ARCHETYPE_BADGE_ICONS[i],
  })),
  {
    id: 'first-seal',
    title: 'FIRST SEAL',
    essence: 'Day one, kept',
    description: 'Seal your first day with an honest evening reflection.',
    icon: 'moon-star',
  },
  {
    id: 'rhythm-7',
    title: '7-DAY RHYTHM',
    essence: 'A week of showing up',
    description: 'Keep your rhythm alive for seven days — grace days count.',
    icon: 'calendar-check',
  },
  {
    id: 'first-quest',
    title: 'FIRST QUEST',
    essence: 'A promise, proven',
    description: 'Complete your first weekly quest.',
    icon: 'target',
  },
  {
    id: 'deep-roots',
    title: 'DEEP ROOTS',
    essence: 'One pillar, grown strong',
    description: 'Grow any single pillar to 70 or beyond.',
    icon: 'tree-pine',
  },
  {
    id: 'grace-return',
    title: 'GRACE RETURN',
    essence: 'Falling behind is human',
    description: 'Miss a day, take a grace day, and come back anyway.',
    icon: 'heart-handshake',
  },
  {
    id: 'first-spark',
    title: 'FIRST SPARK',
    essence: 'An unplanned win',
    description: 'Log your first unplanned win on the hex.',
    icon: 'zap',
  },
];

export function getBadgeMeta(id: string): BadgeMeta | undefined {
  return BADGE_CATALOG.find((b) => b.id === id);
}

export interface EvidenceSourceItem {
  id: string;
  pillar: PillarId;
  stance: 'supporting' | 'counter';
  kind: 'ritual' | 'win' | 'reflection' | 'quest' | 'rhythm';
  label: string;
  occurredAt: string;
  weight: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Recency-weighted confidence for a pillar's Meridian evidence.
 * Repeated, varied, recent proof strengthens confidence; sparse, old,
 * or one-sided evidence keeps it cautious. This is a transparent
 * product heuristic, not a statistical measurement.
 */
export function summarizePillarEvidence(
  profile: Pick<UserProfile, 'scores' | 'answers' | 'weekDots'>,
  items: EvidenceSourceItem[],
  now = new Date(),
): import('../types/meridian').PillarEvidenceSummary[] {
  const nowMs = now.getTime();

  const recencyWeight = (iso: string) => {
    const ageDays = Math.max(0, (nowMs - new Date(iso).getTime()) / DAY_MS);
    if (!Number.isFinite(ageDays)) return 0.15;
    if (ageDays <= 7) return 1;
    if (ageDays <= 30) return 0.8;
    if (ageDays <= 90) return 0.55;
    return 0.3;
  };

  return PILLAR_ORDER.map((pillar) => {
    const scoped = items
      .filter((item) => item.pillar === pillar && Number.isFinite(new Date(item.occurredAt).getTime()))
      .map((item) => ({
        ...item,
        label: item.label.trim().slice(0, 180),
        weight: Math.max(0.1, Math.min(3, Number(item.weight) || 0.1)) * recencyWeight(item.occurredAt),
      }))
      .filter((item) => item.label)
      .sort((a, b) => +new Date(b.occurredAt) - +new Date(a.occurredAt));

    const supporting = scoped.filter((item) => item.stance === 'supporting');
    const counter = scoped.filter((item) => item.stance === 'counter');
    const supportWeight = supporting.reduce((sum, item) => sum + item.weight, 0);
    const counterWeight = counter.reduce((sum, item) => sum + item.weight, 0);
    const kinds = new Set(scoped.map((item) => item.kind)).size;
    const latestMs = scoped.length ? +new Date(scoped[0].occurredAt) : Number.NaN;
    const latestAgeDays = Number.isFinite(latestMs) ? Math.max(0, (nowMs - latestMs) / DAY_MS) : 999;

    // Amount matters up to a saturation point; variety and balance add
    // confidence, while stale or one-sided records keep it provisional.
    let confidenceScore = Math.min(36, supportWeight * 6);
    confidenceScore += Math.min(18, (supporting.length + counter.length) * 2);
    confidenceScore += kinds * 5;
    if (supportWeight > 0 && counterWeight > 0) confidenceScore += 8;
    if (supportWeight >= counterWeight * 2 && counterWeight > 0) confidenceScore += 4;
    if (latestAgeDays <= 7) confidenceScore += 10;
    else if (latestAgeDays <= 30) confidenceScore += 6;
    else if (latestAgeDays <= 90) confidenceScore += 3;
    confidenceScore = Math.max(0, Math.min(100, Math.round(confidenceScore)));

    const confidence =
      confidenceScore >= 72 ? 'high' : confidenceScore >= 42 ? 'medium' : 'low';

    return {
      pillar,
      score: profile.scores[pillar] ?? 0,
      baselineScore: profile.answers.baselineScores[pillar] ?? 0,
      confidence,
      confidenceScore,
      supportWeight: Math.round(supportWeight * 10) / 10,
      counterWeight: Math.round(counterWeight * 10) / 10,
      latestActivityAt: scoped[0]?.occurredAt,
      supporting: supporting.slice(0, 6),
      counter: counter.slice(0, 4),
    };
  });
}

/**
 * Which badge ids this profile currently qualifies for. Pure and
 * deterministic; the server grants permanently (stored unlocks), so
 * later score drops never revoke an earned badge.
 */
export function evaluateBadgeIds(
  profile: Pick<
    UserProfile,
    'scores' | 'rhythmDays' | 'weekDots' | 'weeklyQuest' | 'loggedMoments' | 'dayClosed' | 'eveningReflection'
  >,
): string[] {
  const ids: string[] = [];
  const avg = getAverageScore(profile.scores);
  ARCHETYPES.forEach((stage, i) => {
    if (avg >= stage.minAverage) ids.push(ARCHETYPE_BADGE_IDS[i]);
  });
  if (profile.dayClosed || (profile.eveningReflection || '').trim()) ids.push('first-seal');
  if ((profile.rhythmDays || 0) >= 7) ids.push('rhythm-7');
  if (profile.weeklyQuest?.completed) ids.push('first-quest');
  if (PILLAR_ORDER.some((p) => (profile.scores[p] ?? 0) >= 70)) ids.push('deep-roots');
  if ((profile.weekDots || []).includes('grace')) ids.push('grace-return');
  if ((profile.loggedMoments || []).length >= 1) ids.push('first-spark');
  return ids;
}

export const SEASONS: {
  id: SeasonId;
  title: string;
  subtitle: string;
  echo: string;
}[] = [
  {
    id: 'rebuilding',
    title: 'Rebuilding from the ground up',
    subtitle: 'Clearing the noise and laying new foundations at a human pace.',
    echo: 'rebuilding with quiet honesty',
  },
  {
    id: 'drifting',
    title: 'Quietly drifting on autopilot',
    subtitle: 'Days feel fine on paper, yet something inside wants to wake back up.',
    echo: 'waking back up from autopilot',
  },
  {
    id: 'restless',
    title: 'Restless & ready to rise',
    subtitle: 'You feel the spark of a bigger chapter—now it needs real daily form.',
    echo: 'turning restlessness into real craft',
  },
  {
    id: 'juggling',
    title: 'Carrying too much at once',
    subtitle: 'Busy from morning to night, craving steadiness and room to breathe.',
    echo: 'reclaiming stillness inside a full life',
  },
];

export const FRICTION_OPTIONS: {
  id: string;
  label: string;
  pillarHint: PillarId;
}[] = [
  { id: 'scrolling', label: 'Scattered focus & late-night scrolling', pillarHint: 'discipline' },
  { id: 'promises', label: 'Breaking small promises to myself', pillarHint: 'discipline' },
  { id: 'empty', label: 'Running low on physical energy', pillarHint: 'physical' },
  { id: 'disconnected', label: 'Feeling quietly disconnected from people', pillarHint: 'social' },
  { id: 'overthinking', label: 'Overthinking instead of beginning', pillarHint: 'mental' },
  { id: 'potential', label: 'Knowing I am capable of more', pillarHint: 'ambition' },
];

export const PACE_OPTIONS: {
  id: PaceId;
  title: string;
  duration: string;
  description: string;
}[] = [
  {
    id: 'gentle',
    title: 'Gentle Sparks',
    duration: '5–8 min / day',
    description: 'Tiny rituals so frictionless you can keep them even on a chaotic Tuesday.',
  },
  {
    id: 'steady',
    title: 'Daily Rhythm',
    duration: '15–20 min / day',
    description: 'A grounded trio of habits that builds noticeable momentum within two weeks.',
  },
  {
    id: 'deep',
    title: 'Deep Craft',
    duration: '30+ min / day',
    description: 'Intentional daily blocks for people ready to reshape their baseline fast.',
  },
];

export const RHYTHM_TIMES: {
  id: RhythmTimeId;
  title: string;
  window: string;
  description: string;
}[] = [
  {
    id: 'morning',
    title: 'Early Morning Light',
    window: '6:00 – 9:30 AM',
    description: 'Before the world asks anything of you—a calm opening ritual.',
  },
  {
    id: 'midday',
    title: 'Midday Exhale',
    window: '12:00 – 3:00 PM',
    description: 'A deliberate pause to reset your posture, mind, and afternoon.',
  },
  {
    id: 'evening',
    title: 'Evening Wind-Down',
    window: '8:00 – 11:00 PM',
    description: 'Closing the day gently so tomorrow begins already clear.',
  },
];

export const MOTIVATION_OPTIONS: {
  id: MotivationId;
  title: string;
  description: string;
}[] = [
  {
    id: 'visual',
    title: 'Watching my shape visibly evolve',
    description: 'Seeing the hex expand little by little turns invisible effort into proof.',
  },
  {
    id: 'gentle-nudge',
    title: 'A warm reset with zero guilt',
    description: 'Knowing a missed day never wipes my progress back to zero.',
  },
  {
    id: 'self-trust',
    title: 'Proving I keep my own word',
    description: 'The quiet pride of doing the small thing I said I would do.',
  },
  {
    id: 'purpose',
    title: 'Remembering who I am becoming',
    description: 'Staying tethered to my 90-day promise when the day feels heavy.',
  },
];

export const PROMISE_STARTERS: string[] = [
  'treating my body and mornings like they actually matter.',
  'building the quiet confidence that comes from keeping my word.',
  'finishing the creative project I keep putting off until next month.',
  'showing up warm and present for the people I love.',
];

export const MOOD_WEATHER: Record<
  MoodId,
  {
    label: string;
    mentorReply: string;
    suggestion: string;
  }
> = {
  grounded: {
    label: 'Grounded',
    mentorReply:
      'Steadiness is underrated magic. Use this calm footing to knock out your anchor ritual early while it feels light.',
    suggestion: 'Anchor ritual first',
  },
  clear: {
    label: 'Clear',
    mentorReply:
      'When the fog lifts, protect that clarity. Give your sharpest 15 minutes to the pillar you care most about before the inbox wins.',
    suggestion: 'Protect one focused block',
  },
  tender: {
    label: 'Tender',
    mentorReply:
      'Soft days still count—maybe more than the loud ones. Shrink one ritual to two minutes and let yourself be proud of showing up gently.',
    suggestion: 'Keep it light today',
  },
  'fired-up': {
    label: 'Fired Up',
    mentorReply:
      'Channel that warmth into craft, not overcommitting. Finish your three rituals cleanly and log one bold moment on your hex.',
    suggestion: 'Channel into one bold step',
  },
  foggy: {
    label: 'Foggy',
    mentorReply:
      'No big decisions in the fog—just one physical or mental micro-ritual to clear the windshield. Start with the smallest circle below.',
    suggestion: 'Start with a 3-min reset',
  },
};

const RITUAL_LIBRARY: Record<
  PillarId,
  Record<PaceId, { title: string; subtitle: string; minutes: number; xp: number }>
> = {
  physical: {
    gentle: {
      title: 'Step into morning daylight + 5 min mobility',
      subtitle: 'Wake up your nervous system before looking at a single notification.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: '15-minute brisk walk without headphones',
      subtitle: 'Let your body move and your thoughts untangle in real air.',
      minutes: 15,
      xp: 10,
    },
    deep: {
      title: '30-minute intentional strength or cardio session',
      subtitle: 'Train your energy reserve so the rest of the day feels lighter.',
      minutes: 30,
      xp: 12,
    },
  },
  social: {
    gentle: {
      title: 'Send one unhurried check-in text or voice note',
      subtitle: 'Reach out to someone you appreciate—no agenda, just warmth.',
      minutes: 4,
      xp: 7,
    },
    steady: {
      title: 'Have one phone-down conversation today',
      subtitle: 'Give someone 15 minutes of your undivided presence and curiosity.',
      minutes: 15,
      xp: 9,
    },
    deep: {
      title: 'Host or initiate a real connection moment',
      subtitle: 'Call a close friend, share a meal, or plan something memorable this week.',
      minutes: 25,
      xp: 11,
    },
  },
  discipline: {
    gentle: {
      title: 'Keep one 5-minute distraction-free start to your main task',
      subtitle: 'Crossing the starting line is 80% of self-trust.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: 'One 20-minute single-tab focus sprint',
      subtitle: 'Close extra windows, set a quiet timer, and finish one meaningful piece.',
      minutes: 20,
      xp: 10,
    },
    deep: {
      title: 'Protect a 45-minute deep work sanctuary block',
      subtitle: 'A closed door and a clear desk. Build something you will be glad exists tonight.',
      minutes: 45,
      xp: 13,
    },
  },
  mental: {
    gentle: {
      title: 'Three slow breaths + one honest line in your journal',
      subtitle: 'Name what you feel right now so it stops humming in the background.',
      minutes: 4,
      xp: 7,
    },
    steady: {
      title: '10 minutes of quiet stillness or breathwork',
      subtitle: 'Step off the conveyor belt and let your mind settle back into your body.',
      minutes: 10,
      xp: 9,
    },
    deep: {
      title: '20-minute evening reflection & mental offload',
      subtitle: "Empty tomorrow's worries onto paper so you can rest cleanly.",
      minutes: 20,
      xp: 11,
    },
  },
  intellect: {
    gentle: {
      title: 'Read 5 pages of a book that stretches your thinking',
      subtitle: 'Trade five minutes of feed scrolling for a sharper, calmer mind.',
      minutes: 6,
      xp: 7,
    },
    steady: {
      title: 'Read 15 minutes + capture one idea worth keeping',
      subtitle: 'Turn passive reading into personal wisdom you actually remember.',
      minutes: 15,
      xp: 9,
    },
    deep: {
      title: '30-minute study or deep-reading studio session',
      subtitle: 'Immerse yourself in a book, paper, or skill you genuinely want to master.',
      minutes: 30,
      xp: 12,
    },
  },
  ambition: {
    gentle: {
      title: 'Take one 7-minute brave step toward your bigger goal',
      subtitle: 'Draft the email, sketch the outline, or ship the first imperfect draft.',
      minutes: 7,
      xp: 8,
    },
    steady: {
      title: 'Spend 20 minutes advancing your personal craft',
      subtitle: 'Work on the project that makes future-you quietly grateful.',
      minutes: 20,
      xp: 10,
    },
    deep: {
      title: '40-minute needle-mover block on your North Star',
      subtitle: 'Before reacting to everyone else, invest your finest energy in your vision.',
      minutes: 40,
      xp: 13,
    },
  },
};

/**
 * Counter-habit rituals dedicated to each friction, per pace tier.
 * Slot 3 of the ritual trio is drawn from here (not the generic pillar
 * library) so the friction a user named produces a recognizably
 * different task. Pillar comes from FRICTION_OPTIONS[].pillarHint.
 */
const FRICTION_RITUALS: Record<
  string,
  Record<PaceId, { title: string; subtitle: string; minutes: number; xp: number }>
> = {
  scrolling: {
    gentle: {
      title: 'Tonight, your phone charges outside the bedroom',
      subtitle: 'Help future-you wake up slower and calmer.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: 'Swap one scroll-break for a 20-minute feed-free reset',
      subtitle: 'Walk, stretch, music — anything in. Notice the urge, change the channel.',
      minutes: 20,
      xp: 10,
    },
    deep: {
      title: 'One full evening with feeds closed',
      subtitle: 'Books, people, or glorious boredom — let ideas show up in the empty space.',
      minutes: 45,
      xp: 13,
    },
  },
  promises: {
    gentle: {
      title: 'Keep the one 5-minute promise you set this morning',
      subtitle: 'Tiny kept promises rebuild self-trust faster than grand plans.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: "Write tonight's one non-negotiable, then keep it",
      subtitle: "Choose tomorrow's single must-do before bed — then honor just that.",
      minutes: 15,
      xp: 10,
    },
    deep: {
      title: 'Evening review: every promise kept or honestly missed',
      subtitle: "No shame, just data — five honest minutes that protect tomorrow's word.",
      minutes: 20,
      xp: 12,
    },
  },
  empty: {
    gentle: {
      title: 'Fuel check: protein + a full glass of water before noon',
      subtitle: 'Borrowed energy always comes due — fuel first, then push.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: '15-minute walk after your next meal',
      subtitle: 'A post-meal walk beats the afternoon crash you keep medicating with scrolling.',
      minutes: 15,
      xp: 10,
    },
    deep: {
      title: '30-minute wind-down: dim lights, warm shower, screens low',
      subtitle: "Energy is built the night before — protect tomorrow's battery.",
      minutes: 30,
      xp: 12,
    },
  },
  disconnected: {
    gentle: {
      title: 'Text the person you have quietly drifted from',
      subtitle: 'No occasion needed — one honest line to someone you miss.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: 'Put a walk or meal with someone in the calendar this week',
      subtitle: 'Connection that lives only in intentions fades. Give it a date.',
      minutes: 15,
      xp: 10,
    },
    deep: {
      title: 'Properly catch up with someone you have not spoken to in months',
      subtitle: 'Pick up where you left off — a real conversation, not logistics.',
      minutes: 30,
      xp: 12,
    },
  },
  overthinking: {
    gentle: {
      title: 'Say the spinning thought out loud, exactly as it sounds',
      subtitle: 'Heard once, outside your head, a loop loses its echo.',
      minutes: 5,
      xp: 8,
    },
    steady: {
      title: '10-minute brain dump, then the smallest next action',
      subtitle: 'Empty the noise, then underline the very first step.',
      minutes: 10,
      xp: 10,
    },
    deep: {
      title: '20-minute worry window: scheduled thinking, then close it',
      subtitle: 'Give overthinking an appointment — outside it, you are free.',
      minutes: 20,
      xp: 12,
    },
  },
  potential: {
    gentle: {
      title: "7 minutes learning something you're a complete beginner at",
      subtitle: 'Potential grows where you are willing to be bad at first.',
      minutes: 7,
      xp: 8,
    },
    steady: {
      title: 'Share one rough piece of work with someone safe',
      subtitle: 'Potential that stays private stays theoretical. Let one person see it rough.',
      minutes: 20,
      xp: 10,
    },
    deep: {
      title: 'Ship the smallest real version of the thing to one real person',
      subtitle: 'Not perfect — shipped. Real feedback beats private fantasy.',
      minutes: 40,
      xp: 13,
    },
  },
};

/** Season scales every ritual's minutes: heavy seasons shrink the ask. */
const SEASON_MINUTES_SCALE: Record<SeasonId, number> = {
  rebuilding: 1,
  drifting: 0.85,
  restless: 1.1,
  juggling: 0.7,
};

/** Slot 3 (the friction ritual) is framed by the season the user named. */
const SEASON_FRAMES: Record<SeasonId, string> = {
  rebuilding: 'Lay the foundation:',
  drifting: 'Wake up gently:',
  restless: 'Channel the spark:',
  juggling: 'Protect the pause:',
};

/** Slot 1 (the anchor ritual) is styled by what keeps the user going. */
const MOTIVATION_LINES: Record<MotivationId, string> = {
  visual: 'Track it where you can see it — let the hex show the proof.',
  'gentle-nudge': 'Small counts double here — showing up is the win, guilt stays outside.',
  'self-trust': 'One promise, kept quietly, logged honestly.',
  purpose: 'Tie it to your why — the promise you wrote for your next 90 days.',
};

/** Slot 2 (the lowest-score ritual) is timed to the user's golden window. */
const WINDOW_LINES: Record<RhythmTimeId, string> = {
  morning: 'Best placed early — before the day asks anything of you.',
  midday: 'Made for your midday exhale — a reset in the middle of the noise.',
  evening: 'Let it close your day — dim the screens after.',
};

const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

const PACE_TIERS: PaceId[] = ['gentle', 'steady', 'deep'];
/** Below this hex score a pillar's ritual drops one pace tier (gentler task). */
const CRITICAL_TIER_THRESHOLD = 28;
/** Below this, a remaining pillar is critical enough to claim slot 3. */
const CRITICAL_SLOT_THRESHOLD = 25;

export function generateRitualsForAnswers(answers: OnboardingAnswers): DailyRitual[] {
  const scoreOf = (pillar: PillarId) => answers.baselineScores[pillar] ?? 30;

  // Hex-driven intensity: weak pillars get the gentler template tier
  // (never above the user's chosen pace), and every pillar's dose —
  // minutes and XP — scales continuously with its own hex score, so
  // different hex levels never receive the identical ritual. The
  // season scale applies on top. No bands, no plateaus (beyond
  // whole-minute rounding on the shortest templates).
  const effectivePaceFor = (pillar: PillarId): PaceId => {
    const idx = PACE_TIERS.indexOf(answers.pace);
    return scoreOf(pillar) < CRITICAL_TIER_THRESHOLD
      ? PACE_TIERS[Math.max(0, idx - 1)]
      : answers.pace;
  };
  const scoreFactorFor = (pillar: PillarId) => {
    const s = Math.max(0, Math.min(100, scoreOf(pillar)));
    return 0.65 + (s / 100) * 0.7;
  };
  const xpFactorFor = (pillar: PillarId) => {
    const s = Math.max(0, Math.min(100, scoreOf(pillar)));
    return 0.85 + s / 300;
  };
  const scaleMinutes = (m: number, pillar: PillarId) =>
    Math.min(
      60,
      Math.max(3, Math.round(m * SEASON_MINUTES_SCALE[answers.season] * scoreFactorFor(pillar))),
    );
  const scaleXp = (xp: number, pillar: PillarId) =>
    Math.max(1, Math.round(xp * xpFactorFor(pillar)));

  const frictionById = (id: string) => FRICTION_OPTIONS.find((f) => f.id === id);
  // User's own friction order matters: onboarding records picks in order.
  const frictionIds = (answers.frictions || []).filter((id) => frictionById(id));

  const chosen: PillarId[] = [answers.anchorPillar];
  const sortedLowest = [...PILLAR_ORDER]
    .filter((id) => !chosen.includes(id))
    .sort((a, b) => answers.baselineScores[a] - answers.baselineScores[b]);

  if (sortedLowest[0]) {
    chosen.push(sortedLowest[0]);
  }

  // Slot 3 resolution, in priority order:
  //  1. a friction whose pillar is not already in the trio -> its
  //     dedicated counter-habit ritual;
  //  2. a remaining critical pillar (score < 25) -> its (gentler) template;
  //  3. friction #1's dedicated ritual even if its pillar duplicates;
  //  4. the next-weakest pillar's template.
  const unusedFrictionId = frictionIds.find(
    (id) => !chosen.includes(frictionById(id)!.pillarHint),
  );
  const criticalCandidate =
    sortedLowest[1] && scoreOf(sortedLowest[1]) < CRITICAL_SLOT_THRESHOLD
      ? sortedLowest[1]
      : undefined;

  let slot3Pillar: PillarId;
  let slot3Template: { title: string; subtitle: string; minutes: number; xp: number };
  if (unusedFrictionId) {
    slot3Pillar = frictionById(unusedFrictionId)!.pillarHint;
    slot3Template = FRICTION_RITUALS[unusedFrictionId][effectivePaceFor(slot3Pillar)];
  } else if (criticalCandidate) {
    slot3Pillar = criticalCandidate;
    slot3Template = RITUAL_LIBRARY[slot3Pillar][effectivePaceFor(slot3Pillar)];
  } else if (frictionIds[0]) {
    slot3Pillar = frictionById(frictionIds[0])!.pillarHint;
    slot3Template = FRICTION_RITUALS[frictionIds[0]][effectivePaceFor(slot3Pillar)];
  } else {
    slot3Pillar = sortedLowest[1] || 'mental';
    slot3Template = RITUAL_LIBRARY[slot3Pillar][effectivePaceFor(slot3Pillar)];
  }

  const promiseWords = (answers.futurePromise || '').trim().split(/\s+/).filter(Boolean);
  const promiseEcho = promiseWords.length
    ? ` Your words: "${promiseWords.slice(0, 8).join(' ')}${promiseWords.length > 8 ? '…' : ''}"`
    : '';

  const anchorTemplate = RITUAL_LIBRARY[answers.anchorPillar][effectivePaceFor(answers.anchorPillar)];
  const slot2Pillar = sortedLowest[0] || 'mental';
  const slot2Template = RITUAL_LIBRARY[slot2Pillar][effectivePaceFor(slot2Pillar)];

  const slots: { pillar: PillarId; title: string; subtitle: string; minutes: number; xp: number }[] = [
    {
      pillar: answers.anchorPillar,
      title: anchorTemplate.title,
      subtitle: `${anchorTemplate.subtitle} ${MOTIVATION_LINES[answers.motivation]}${promiseEcho}`,
      minutes: anchorTemplate.minutes,
      xp: anchorTemplate.xp,
    },
    {
      pillar: slot2Pillar,
      title: slot2Template.title,
      subtitle: `${slot2Template.subtitle} ${WINDOW_LINES[answers.bestTime]}`,
      minutes: slot2Template.minutes,
      xp: slot2Template.xp,
    },
    {
      pillar: slot3Pillar,
      title: slot3Template.title,
      subtitle: `${SEASON_FRAMES[answers.season]} ${lowerFirst(slot3Template.subtitle)}`,
      minutes: slot3Template.minutes,
      xp: slot3Template.xp,
    },
  ];

  return slots.map((slot, index) => ({
    id: `ritual-${slot.pillar}-${index}`,
    title: slot.title,
    subtitle: slot.subtitle,
    pillar: slot.pillar,
    minutes: scaleMinutes(slot.minutes, slot.pillar),
    xp: scaleXp(slot.xp, slot.pillar),
    completed: false,
  }));
}

export function getAlternateRitual(
  pillar: PillarId,
  currentTitle: string,
): Omit<DailyRitual, 'id' | 'completed'> {
  const options = PILLARS[pillar].quickWins;
  const pick = options.find((w) => w.title !== currentTitle) || options[0];
  return {
    title: pick.title,
    subtitle: PILLARS[pillar].tagline,
    pillar,
    minutes: pick.minutes,
    xp: pick.xp + 2,
  };
}

export function synthesizeMentorLetter(answers: OnboardingAnswers): {
  headline: string;
  body: string;
  focusNote: string;
} {
  const name = answers.name.trim() || 'friend';
  const seasonObj = SEASONS.find((s) => s.id === answers.season) || SEASONS[0];
  const anchorMeta = PILLARS[answers.anchorPillar];
  const paceObj = PACE_OPTIONS.find((p) => p.id === answers.pace) || PACE_OPTIONS[1];
  const promise =
    answers.futurePromise.trim() ||
    'keeping the quiet promises that actually change how my life feels.';

  const headline = `${name}, your shape is already speaking.`;
  const body = `You arrived here in a season of ${seasonObj.echo}. Most apps would hand you twenty checkboxes and ask you to become a machine overnight—we won't. By anchoring your next 30 days around ${anchorMeta.shortLabel} at a ${paceObj.title.toLowerCase()} pace (${paceObj.duration}), every other corner of your hex will naturally lift with it.`;
  const focusNote = `Whenever a day feels heavy, we'll bring you right back to your own words: "I'm glad we didn't give up on ${promise.replace(/\.$/, '')}."`;

  return { headline, body, focusNote };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetweenDateKeys(fromKey: string, toKey: string): number {
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  const fromUtc = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const toUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.max(0, Math.round((toUtc - fromUtc) / 86_400_000));
}

/** Advances rituals & 7-day rhythm cleanly on a new morning, turning skipped days into gentle Grace Days */
export function rolloverProfileIfNewDay(profile: UserProfile): {
  profile: UserProfile;
  rolledOver: boolean;
  graceDaysAdded: number;
} {
  const todayKey = getLocalDateKey();
  if (!profile.lastActiveDate) {
    return {
      profile: { ...profile, lastActiveDate: todayKey },
      rolledOver: false,
      graceDaysAdded: 0,
    };
  }
  if (profile.lastActiveDate === todayKey) {
    return { profile, rolledOver: false, graceDaysAdded: 0 };
  }

  const elapsed = daysBetweenDateKeys(profile.lastActiveDate, todayKey);
  if (elapsed <= 0) {
    return { profile, rolledOver: false, graceDaysAdded: 0 };
  }

  const showedUpLastTime =
    Boolean(profile.dayClosed) ||
    profile.rituals.some((r) => r.completed) ||
    profile.loggedMoments.length > 0;

  const nextDots: ('active' | 'grace' | 'today' | 'upcoming')[] = [...profile.weekDots];
  const lastTodayIdx = nextDots.lastIndexOf('today');
  if (lastTodayIdx !== -1) {
    nextDots[lastTodayIdx] = showedUpLastTime ? 'active' : 'grace';
  }

  const intermediateGrace = Math.min(6, Math.max(0, elapsed - 1));
  for (let i = 0; i < intermediateGrace; i++) {
    nextDots.push('grace');
  }
  nextDots.push('today');
  const trimmedDots = nextDots.slice(-7);

  const zeroDelta: PillarScores = {
    physical: 0,
    social: 0,
    discipline: 0,
    mental: 0,
    intellect: 0,
    ambition: 0,
  };

  return {
    profile: {
      ...profile,
      todayDelta: zeroDelta,
      rituals: profile.rituals.map((r) => ({ ...r, completed: false })),
      loggedMoments: [],
      dayClosed: false,
      eveningReflection: '',
      rhythmDays: showedUpLastTime ? profile.rhythmDays + 1 : profile.rhythmDays,
      weekDots: trimmedDots,
      lastActiveDate: todayKey,
    },
    rolledOver: true,
    graceDaysAdded: intermediateGrace,
  };
}

export function createProfileFromOnboarding(answers: OnboardingAnswers): UserProfile {
  const rituals = generateRitualsForAnswers(answers);
  const weeklyQuest = getWeeklyQuestForPillar(answers.anchorPillar);
  const zeroDelta: PillarScores = {
    physical: 0,
    social: 0,
    discipline: 0,
    mental: 0,
    intellect: 0,
    ambition: 0,
  };
  return {
    isPersonalized: true,
    answers: {
      ...answers,
      name: answers.name.trim() || 'Explorer',
      futurePromise:
        answers.futurePromise.trim() ||
        'building the quiet confidence that comes from keeping my word.',
    },
    scores: { ...answers.baselineScores },
    todayDelta: zeroDelta,
    rituals,
    loggedMoments: [],
    weeklyQuest,
    dayClosed: false,
    eveningReflection: '',
    rhythmDays: 1,
    weekDots: ['upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'today'],
    mood: 'grounded',
    lastActiveDate: getLocalDateKey(),
    createdAt: new Date().toISOString(),
  };
}

export const WEEKLY_QUESTS: Record<
  PillarId,
  { id: string; title: string; description: string; xp: number }[]
> = {
  physical: [
    {
      id: 'wq-phys-1',
      title: 'Take a 45-minute sunrise or golden-hour walk somewhere new',
      description: 'Leave podcasts behind and explore a street, park, or trail you never visit.',
      xp: 15,
    },
    {
      id: 'wq-phys-2',
      title: 'Cook one slow, nourishing meal completely from scratch',
      description: 'Put on warm music and treat feeding yourself like an act of respect.',
      xp: 15,
    },
  ],
  social: [
    {
      id: 'wq-soc-1',
      title: 'Invite someone you admire for a 20-minute coffee or walk',
      description: 'One brave, warm invitation can open an entire season of friendship.',
      xp: 15,
    },
    {
      id: 'wq-soc-2',
      title: 'Write a handwritten or unhurried thank-you note to a mentor',
      description: 'Tell someone clearly how their presence changed your path.',
      xp: 15,
    },
  ],
  discipline: [
    {
      id: 'wq-disc-1',
      title: 'Keep one Sunday morning completely offline until noon',
      description: 'Reclaim three unfragmented hours of your own attention and see how calm you feel.',
      xp: 15,
    },
    {
      id: 'wq-disc-2',
      title: 'Finish one nagging task you have deferred for over two weeks',
      description: 'Clear the quiet mental rent it has been charging you every morning.',
      xp: 15,
    },
  ],
  mental: [
    {
      id: 'wq-ment-1',
      title: 'Spend one quiet hour alone at a café with only a notebook',
      description: 'No phone on the table—just watch your thoughts slow down and surface.',
      xp: 15,
    },
    {
      id: 'wq-ment-2',
      title: 'Take a full screen-free evening two hours before sleep',
      description: 'Trade late-night noise for warm lamps, tea, and a real book.',
      xp: 15,
    },
  ],
  intellect: [
    {
      id: 'wq-int-1',
      title: 'Read one long-form essay and write a 5-sentence synthesis',
      description: 'Distilling an idea into your own voice turns reading into real craft.',
      xp: 15,
    },
    {
      id: 'wq-int-2',
      title: 'Visit a museum, bookstore, or library purely out of curiosity',
      description: 'Wander slowly without an agenda and let something unexpected spark you.',
      xp: 15,
    },
  ],
  ambition: [
    {
      id: 'wq-amb-1',
      title: 'Share one imperfect draft or idea with someone whose eye you trust',
      description: 'Momentum blooms the second your work leaves the privacy of your head.',
      xp: 15,
    },
    {
      id: 'wq-amb-2',
      title: 'Spend 90 uninterrupted minutes building your North Star project',
      description: 'Protect one sacred studio block this week purely for the future you want.',
      xp: 15,
    },
  ],
};

export function getWeeklyQuestForPillar(pillar: PillarId, excludeId?: string): WeeklyQuest {
  const pool = WEEKLY_QUESTS[pillar];
  const pick = pool.find((q) => q.id !== excludeId) || pool[0];
  return {
    ...pick,
    pillar,
    completed: false,
  };
}

/** Computes a gentle, realistic 90-day shape projection from current scores, anchor pillar, and pace */
export function compute90DayProjection(
  scores: PillarScores,
  anchorPillar: PillarId,
  pace: PaceId,
): PillarScores {
  const paceBoost = pace === 'gentle' ? 14 : pace === 'steady' ? 22 : 30;
  const projected = { ...scores };
  for (const id of PILLAR_ORDER) {
    const extra = id === anchorPillar ? paceBoost + 12 : Math.round(paceBoost * 0.72);
    projected[id] = Math.min(96, scores[id] + extra);
  }
  return projected;
}

/** Evaluates whole-life harmony across all 6 pillars */
export function getResonanceInfo(scores: PillarScores): {
  isResonant: boolean;
  spread: number;
  harmonyPct: number;
  label: string;
} {
  const vals = PILLAR_ORDER.map((id) => scores[id]);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const avg = getAverageScore(scores);
  const spread = max - min;
  const harmonyPct = Math.max(25, Math.min(100, Math.round(100 - spread * 1.35)));
  const isResonant = spread <= 22 && avg >= 36;
  const label = isResonant
    ? 'Whole-Life Resonance'
    : spread <= 28
      ? 'Balanced Growth'
      : 'Focused Stretch';
  return { isResonant, spread, harmonyPct, label };
}

/** Contextual 1-line warm mentor micro-reflections during onboarding */
export function getOnboardingWhisper(step: number, answers: OnboardingAnswers): string | null {
  const name = answers.name.trim() || 'friend';
  if (step === 2) {
    if (answers.season === 'rebuilding') {
      return `Starting from the ground up is quietly brave, ${name}. Clean soil grows the strongest roots.`;
    }
    if (answers.season === 'drifting') {
      return 'Noticing autopilot is the exact moment autopilot starts to loosen its grip.';
    }
    if (answers.season === 'restless') {
      return 'Restlessness is just energy waiting for a clear container. Let us give it shape.';
    }
    return 'When you are carrying a lot, the answer is never adding more weight—it is finding one steady anchor.';
  }
  if (step === 3) {
    if (answers.frictions.includes('potential') && answers.season === 'drifting') {
      return 'That quiet gap between how life looks and how it feels is loud. We will close it gently.';
    }
    if (answers.frictions.includes('promises')) {
      return 'We rebuild self-trust by making promises tiny enough to keep—then letting them compound.';
    }
    if (answers.frictions.includes('overthinking')) {
      return 'Action quiets the mind faster than analysis ever will. Your Day-1 rituals will start small and light.';
    }
    if (answers.frictions.includes('empty')) {
      return 'Energy comes first. Everything else feels twice as hard when your body is running on fumes.';
    }
    return 'Naming the drag honestly takes half its power away.';
  }
  if (step === 5) {
    const meta = PILLARS[answers.anchorPillar];
    return `Anchoring on ${meta.shortLabel} is a wise lever—${meta.mentorInsight}`;
  }
  if (step === 6) {
    if (answers.pace === 'gentle') {
      return 'Five kept minutes every Tuesday beats a heroic Sunday that fizzles out by Wednesday.';
    }
    if (answers.pace === 'steady') {
      return 'Fifteen steady minutes a day is over ninety quiet hours a year. That changes a life.';
    }
    return 'Deep craft thrives on calm consistency. We will keep your trio sharp and focused.';
  }
  if (step === 8) {
    if (answers.motivation === 'gentle-nudge') {
      return 'Grace days are built right into your 7-day rhythm—Meridian will never punish you for being human.';
    }
    if (answers.motivation === 'visual') {
      return 'Your Day-1 baseline stays as a quiet ghost outline on your hex, so you can always see how far you grew.';
    }
    return 'We will weave this right into how your sanctuary greets you each day.';
  }
  return null;
}

export interface HumanStory {
  id: string;
  name: string;
  chapter: string;
  quote: string;
  archetypeShift: string;
  anchorPillar: PillarId;
  day1Scores: PillarScores;
  day45Scores: PillarScores;
  threeRituals: { title: string; pillar: PillarId; minutes: number }[];
}

export const HUMAN_STORIES: HumanStory[] = [
  {
    id: 'clara',
    name: 'Clara',
    chapter: 'Rebuilding from burnout',
    quote:
      'Other habit apps made me feel guilty by day four. Watching my Day-1 silhouette stay behind my new hex made small walks and ten-minute exhales feel genuinely sacred.',
    archetypeShift: 'THE STARTER → THE ANCHORED',
    anchorPillar: 'physical',
    day1Scores: { physical: 20, social: 26, discipline: 24, mental: 18, intellect: 38, ambition: 32 },
    day45Scores: { physical: 58, social: 49, discipline: 52, mental: 60, intellect: 54, ambition: 56 },
    threeRituals: [
      { title: '10-min morning daylight walk', pillar: 'physical', minutes: 10 },
      { title: '3 slow breaths before opening email', pillar: 'mental', minutes: 3 },
      { title: 'One voice note to a close friend', pillar: 'social', minutes: 4 },
    ],
  },
  {
    id: 'devon',
    name: 'Devon',
    chapter: 'Escaping quiet autopilot',
    quote:
      'I was scrolling away every evening wondering why weeks blurred together. Just one 20-minute single-tab ritual and my weekly offline Sunday morning woke my whole life back up.',
    archetypeShift: 'THE SPARK → THE ARCHITECT',
    anchorPillar: 'discipline',
    day1Scores: { physical: 34, social: 32, discipline: 18, mental: 30, intellect: 36, ambition: 28 },
    day45Scores: { physical: 56, social: 54, discipline: 68, mental: 58, intellect: 64, ambition: 66 },
    threeRituals: [
      { title: '20-min single-tab deep sprint', pillar: 'discipline', minutes: 20 },
      { title: 'Read 10 pages before bed', pillar: 'intellect', minutes: 12 },
      { title: 'Move one needle on side studio', pillar: 'ambition', minutes: 15 },
    ],
  },
  {
    id: 'priya',
    name: 'Priya',
    chapter: 'Shipping what she kept postponing',
    quote:
      'Seeing my 90-day promise pinned beside my rituals every morning stopped me from overthinking. Forty-five calm days later, my first independent release is finally live.',
    archetypeShift: 'THE STEADY → THE ARCHITECT',
    anchorPillar: 'ambition',
    day1Scores: { physical: 44, social: 48, discipline: 38, mental: 36, intellect: 52, ambition: 30 },
    day45Scores: { physical: 62, social: 64, discipline: 66, mental: 60, intellect: 72, ambition: 78 },
    threeRituals: [
      { title: '25-min craft block before inbox', pillar: 'ambition', minutes: 25 },
      { title: 'Capture one book insight daily', pillar: 'intellect', minutes: 8 },
      { title: 'Evening 5-min desk & mind reset', pillar: 'mental', minutes: 5 },
    ],
  },
];
