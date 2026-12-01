import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig, type EmailAdapter } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { Resend } from 'resend'
import { launchCollections } from './modules/launch/cms/collections'
import { LaunchSettings } from './modules/launch/cms/settings'
import { cmsDatabaseUrl, NERLEV_CMS_SCHEMA } from './modules/launch/cms/configuration'

const directory = path.dirname(fileURLToPath(import.meta.url))
const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const recipient = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object' && 'address' in value && typeof value.address === 'string')
    return value.address
  return ''
}

const emailAdapter: EmailAdapter = () => ({
  name: 'nerlev-resend',
  defaultFromAddress: process.env.PAYLOAD_EMAIL_FROM || 'setup@nerlev.invalid',
  defaultFromName: 'NerLev',
  async sendEmail(message) {
    const key = process.env.RESEND_API_KEY,
      from = process.env.PAYLOAD_EMAIL_FROM
    if (!key || !from) throw new Error('O remetente de autenticação ainda não está configurado.')
    const to = (Array.isArray(message.to) ? message.to : [message.to])
      .map(recipient)
      .filter(Boolean)
    if (!to.length) throw new Error('Destinatário indisponível.')
    const content =
      typeof message.html === 'string'
        ? { html: message.html }
        : { text: typeof message.text === 'string' ? message.text : '' }
    const result = await new Resend(key).emails.send({
      from,
      to,
      subject: message.subject || 'NerLev',
      replyTo: 'baxhentech@gmail.com',
      ...content,
    })
    if (result.error) throw new Error('Não foi possível enviar o email de autenticação.')
    return result.data
  },
})

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || randomBytes(32).toString('hex'),
  serverURL: siteOrigin,
  cookiePrefix: 'nerlev',
  telemetry: false,
  routes: { admin: '/admin', api: '/api/cms' },
  cors: [siteOrigin],
  csrf: [siteOrigin],
  admin: {
    user: 'users',
    avatar: 'default',
    importMap: {
      baseDir: directory,
      importMapFile: path.resolve(directory, 'app/(payload)/admin/importMap.ts'),
    },
    meta: { titleSuffix: ' — NerLev' },
    components: { beforeDashboard: ['/modules/launch/cms/DashboardLinks#DashboardLinks'] },
  },
  collections: launchCollections,
  globals: [LaunchSettings],
  graphQL: { disable: true },
  email: emailAdapter,
  db: postgresAdapter({
    pool: {
      connectionString: cmsDatabaseUrl() || 'postgresql://127.0.0.1:1/nerlev_disabled',
      max: 3,
      connectionTimeoutMillis: 5000,
    },
    schemaName: NERLEV_CMS_SCHEMA,
    idType: 'uuid',
    push: false,
    disableCreateDatabase: true,
    migrationDir: path.resolve(directory, 'modules/launch/cms/migrations'),
  }),
  typescript: { outputFile: path.resolve(directory, 'payload-types.ts') },
})
