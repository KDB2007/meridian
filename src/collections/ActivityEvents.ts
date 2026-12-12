import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const ActivityEvents: CollectionConfig = {
  slug: 'activity-events',
  admin: {
    useAsTitle: 'label',
    group: 'Founder Insights',
    defaultColumns: ['eventType', 'label', 'pillar', 'user', 'createdAt'],
  },
  access: {
    read: isPayloadAdmin,
    create: isPayloadAdmin,
    update: isPayloadAdmin,
    delete: isPayloadAdmin,
  },
  fields: [
    {
      name: 'eventType',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Onboarding Started', value: 'onboarding_started' },
        { label: 'Blueprint Revealed', value: 'blueprint_revealed' },
        { label: 'Account Created', value: 'account_created' },
        { label: 'Member Signed In', value: 'signed_in' },
        { label: 'Ritual Completed', value: 'ritual_completed' },
        { label: 'Unplanned Win Logged', value: 'win_logged' },
        { label: 'Weekly Quest Completed', value: 'quest_completed' },
        { label: 'Evening Day Sealed', value: 'day_sealed' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'label',
      type: 'text',
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'pillar',
      type: 'select',
      options: [
        { label: 'Physical', value: 'physical' },
        { label: 'Social', value: 'social' },
        { label: 'Discipline', value: 'discipline' },
        { label: 'Mental', value: 'mental' },
        { label: 'Intellect', value: 'intellect' },
        { label: 'Ambition', value: 'ambition' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'metadata',
      type: 'json',
    },
  ],
  timestamps: true,
}
