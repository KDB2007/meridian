import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

const isAdminOrOwner: Access = ({ req }) => {
  if (!req.user) return false
  if (req.user.collection === 'admins') return true
  if (req.user.collection === 'users') {
    return {
      user: {
        equals: req.user.id,
      },
    }
  }
  return false
}

export const DailyReflections: CollectionConfig = {
  slug: 'daily-reflections',
  admin: {
    useAsTitle: 'dateKey',
    group: 'Members',
    defaultColumns: ['dateKey', 'user', 'mood', 'ritualsCompleted', 'xpEarned', 'createdAt'],
  },
  access: {
    read: isAdminOrOwner,
    create: ({ req }) => req.user?.collection === 'admins' || req.user?.collection === 'users',
    update: isAdminOrOwner,
    delete: isPayloadAdmin,
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (req.user?.collection === 'users') {
          data.user = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'dateKey',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'reflection',
      type: 'textarea',
      required: true,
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
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'ritualsCompleted',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'xpEarned',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'archetypeTitle',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
