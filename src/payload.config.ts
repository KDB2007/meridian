import path from 'path'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { resendAdapter } from '@payloadcms/email-resend'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Users } from './collections/Users'
import { DailyReflections } from './collections/DailyReflections'
import { ActivityEvents } from './collections/ActivityEvents'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { 'en': adminLanguage },
  },
  collections: [Admins, Users, DailyReflections, ActivityEvents, Media, Folders, Tags],
  db: postgresAdapter({
    pool: {
      // DATABASE_URI is the canonical name (see .env.example); DATABASE_URL
      // is accepted as fallback because Vercel's Neon integration injects
      // that name automatically.
      connectionString: process.env.DATABASE_URI || process.env.DATABASE_URL || '',
    },
    // Schema is managed by migrations (src/migrations). `pnpm build` runs
    // `payload migrate` before building, so Vercel deploys apply pending
    // migrations. push:true only worked outside production and let the DB
    // drift from migration history — do not re-enable it.
    push: false,
  }),
  // Real email (password resets, admin invites) via Resend when an API key
  // is configured. Without a key (local dev / Figma preview) Payload falls
  // back to logging outgoing mail to the console.
  ...(process.env.RESEND_API_KEY
    ? {
        email: resendAdapter({
          apiKey: process.env.RESEND_API_KEY,
          defaultFromAddress: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          defaultFromName: process.env.RESEND_FROM_NAME || 'Meridian',
        }),
      }
    : {}),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  // MCP endpoint stays available in local/preview tooling but its
  // registration is skipped on the public production deployment.
  // (Removing the plugin outright makes Payload core's
  // /.well-known/oauth-protected-resource route 500, hence `disabled`.)
  plugins: [mcpPlugin({ disabled: process.env.NODE_ENV === 'production' })],
  storage: [
    vercelBlobStorage({
      collections: { [Media.slug]: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
})
