import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

/** Open only while no admin exists, so the first CMS editor can be created at /admin. */
const isFirstAdmin: Access = async ({ req }) => {
  const { totalDocs } = await req.payload.count({
    collection: 'admins',
    overrideAccess: true,
  })
  return totalDocs === 0
}

export const Admins: CollectionConfig = {
  slug: 'admins',
  access: {
    create: isFirstAdmin,
    delete: isPayloadAdmin,
    read: isPayloadAdmin,
    update: isPayloadAdmin,
  },
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
  versions: false,
}
