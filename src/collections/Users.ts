import type { Access, CollectionConfig, FieldAccess } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'
const isPayloadAdminField: FieldAccess = ({ req }) => req.user?.collection === 'admins'

const isAdminOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  if (req.user.collection === 'admins') return true
  if (req.user.collection === 'users') {
    return {
      id: {
        equals: req.user.id,
      },
    }
  }
  return false
}

const PILLAR_OPTIONS = [
  { label: 'Physical', value: 'physical' },
  { label: 'Social', value: 'social' },
  { label: 'Discipline', value: 'discipline' },
  { label: 'Mental', value: 'mental' },
  { label: 'Intellect', value: 'intellect' },
  { label: 'Ambition', value: 'ambition' },
]

function pillarScoreGroup(name: string, label: string, defaultValue: number) {
  return {
    name,
    label,
    type: 'group' as const,
    fields: [
      { name: 'physical', type: 'number' as const, min: 0, max: 100, defaultValue },
      { name: 'social', type: 'number' as const, min: 0, max: 100, defaultValue },
      { name: 'discipline', type: 'number' as const, min: 0, max: 100, defaultValue },
      { name: 'mental', type: 'number' as const, min: 0, max: 100, defaultValue },
      { name: 'intellect', type: 'number' as const, min: 0, max: 100, defaultValue },
      { name: 'ambition', type: 'number' as const, min: 0, max: 100, defaultValue },
    ],
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    forgotPassword: {
      // App users must land on the frontend reset page, not Payload's
      // /admin/reset flow (which only serves the Admins collection).
      generateEmailHTML: async (args) => {
        const token = args?.token || ''
        const serverURL = args?.req?.payload?.config?.serverURL || 'http://localhost:3000'
        const resetURL = `${serverURL}/reset-password?token=${encodeURIComponent(token)}`
        return `<!DOCTYPE html>
<html>
  <body style="font-family: Georgia, serif; color: #211B16; background-color: #F6F1E7; padding: 32px;">
    <h1 style="font-weight: normal;">Reset your Meridian password</h1>
    <p>Someone requested a new password for this account. Use the link below to choose one — it expires in 1 hour.</p>
    <p><a href="${resetURL}" style="display: inline-block; background-color: #211B16; color: #FCF9F3; padding: 12px 24px; border-radius: 9999px; text-decoration: none;">Choose a new password</a></p>
    <p>If the button does not work, copy this link into your browser:<br /><a href="${resetURL}">${resetURL}</a></p>
    <p>If you did not request this, you can safely ignore this email.</p>
  </body>
</html>`
      },
      generateEmailSubject: async () => 'Reset your Meridian password',
    },
  },
  admin: {
    useAsTitle: 'name',
    group: 'Members',
    defaultColumns: [
      'name',
      'email',
      'archetypeTitle',
      'anchorPillar',
      'rhythmDays',
      'membershipStatus',
      'updatedAt',
    ],
  },
  access: {
    admin: ({ req }) => req.user?.collection === 'admins',
    create: () => true,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isPayloadAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      defaultValue: 'Explorer',
    },
    {
      name: 'membershipStatus',
      type: 'select',
      defaultValue: 'free',
      options: [
        { label: 'Free Member', value: 'free' },
        { label: 'Whop Member', value: 'whop_member' },
        { label: 'Founder', value: 'founder' },
      ],
      access: {
        create: isPayloadAdminField,
        update: isPayloadAdminField,
      },
      admin: {
        position: 'sidebar',
        description: 'Managed server-side or via Whop webhook sync.',
      },
    },
    {
      name: 'whopMemberId',
      type: 'text',
      access: {
        create: isPayloadAdminField,
        update: isPayloadAdminField,
      },
      admin: {
        position: 'sidebar',
        description: 'Optional Whop member ID for future membership gating.',
      },
    },
    {
      name: 'archetypeLevel',
      type: 'number',
      defaultValue: 1,
      min: 1,
      max: 6,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'archetypeTitle',
      type: 'text',
      defaultValue: 'THE STARTER',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'rhythmDays',
      type: 'number',
      defaultValue: 1,
      min: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'anchorPillar',
      type: 'select',
      defaultValue: 'discipline',
      options: PILLAR_OPTIONS,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'pace',
      type: 'select',
      defaultValue: 'steady',
      options: [
        { label: 'Gentle Sparks (5–8m)', value: 'gentle' },
        { label: 'Daily Rhythm (15–20m)', value: 'steady' },
        { label: 'Deep Craft (30m+)', value: 'deep' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'season',
      type: 'select',
      defaultValue: 'restless',
      options: [
        { label: 'Rebuilding from the ground up', value: 'rebuilding' },
        { label: 'Quietly drifting on autopilot', value: 'drifting' },
        { label: 'Restless & ready to rise', value: 'restless' },
        { label: 'Carrying too much at once', value: 'juggling' },
      ],
    },
    {
      name: 'frictions',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Scrolling', value: 'scrolling' },
        { label: 'Broken promises', value: 'promises' },
        { label: 'Low physical energy', value: 'empty' },
        { label: 'Disconnected', value: 'disconnected' },
        { label: 'Overthinking', value: 'overthinking' },
        { label: 'Untapped potential', value: 'potential' },
      ],
    },
    {
      name: 'bestTime',
      type: 'select',
      defaultValue: 'morning',
      options: [
        { label: 'Early Morning Light', value: 'morning' },
        { label: 'Midday Exhale', value: 'midday' },
        { label: 'Evening Wind-Down', value: 'evening' },
      ],
    },
    {
      name: 'motivation',
      type: 'select',
      defaultValue: 'visual',
      options: [
        { label: 'Visual progress', value: 'visual' },
        { label: 'Gentle reset without guilt', value: 'gentle-nudge' },
        { label: 'Keeping self-trust', value: 'self-trust' },
        { label: 'Remembering purpose', value: 'purpose' },
      ],
    },
    {
      name: 'futurePromise',
      type: 'textarea',
      defaultValue: 'building the quiet confidence that comes from keeping my word.',
    },
    {
      name: 'mood',
      type: 'select',
      defaultValue: 'grounded',
      options: [
        { label: 'Grounded', value: 'grounded' },
        { label: 'Clear', value: 'clear' },
        { label: 'Tender', value: 'tender' },
        { label: 'Fired Up', value: 'fired-up' },
        { label: 'Foggy', value: 'foggy' },
      ],
    },
    {
      name: 'lastActiveDate',
      type: 'text',
      admin: {
        description: 'Local calendar key (YYYY-MM-DD) used for daily rollover.',
      },
    },
    {
      name: 'dayClosed',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'eveningReflection',
      type: 'textarea',
    },
    pillarScoreGroup('baselineScores', 'Day-1 Baseline Scores', 30),
    pillarScoreGroup('scores', 'Current Living Hex Scores', 30),
    pillarScoreGroup('todayDelta', 'Today XP Delta', 0),
    {
      name: 'weekDots',
      type: 'json',
      defaultValue: ['upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'today'],
    },
    {
      name: 'rituals',
      type: 'array',
      fields: [
        { name: 'ritualId', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'subtitle', type: 'text' },
        { name: 'pillar', type: 'select', required: true, options: PILLAR_OPTIONS },
        { name: 'minutes', type: 'number', required: true, defaultValue: 10 },
        { name: 'xp', type: 'number', required: true, defaultValue: 8 },
        { name: 'completed', type: 'checkbox', defaultValue: false },
        { name: 'isCustom', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'weeklyQuest',
      type: 'group',
      fields: [
        { name: 'questId', type: 'text' },
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'pillar', type: 'select', options: PILLAR_OPTIONS },
        { name: 'xp', type: 'number', defaultValue: 15 },
        { name: 'completed', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'loggedMoments',
      type: 'array',
      fields: [
        { name: 'momentId', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'pillar', type: 'select', required: true, options: PILLAR_OPTIONS },
        { name: 'xp', type: 'number', required: true, defaultValue: 6 },
        { name: 'timeLabel', type: 'text' },
      ],
    },
    {
      // Permanent badge unlocks. Server-granted only (field access locked
      // to Payload admins; the app writes via trusted server evaluation
      // with overrideAccess). Clients can read their own badges.
      name: 'badges',
      type: 'array',
      access: {
        create: isPayloadAdminField,
        update: isPayloadAdminField,
      },
      admin: {
        position: 'sidebar',
        description: 'Earned permanently; evaluated server-side on signup, login rollover, and profile saves.',
      },
      fields: [
        { name: 'badgeId', type: 'text', required: true },
        { name: 'unlockedAt', type: 'text', required: true },
      ],
    },
  ],
  timestamps: true,
}
