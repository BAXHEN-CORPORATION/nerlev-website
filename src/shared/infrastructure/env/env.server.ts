import 'server-only'
import { z } from 'zod'

const optionalText = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().min(1).optional(),
)
const optionalSecret = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().min(32).optional(),
)
const serverSchema = z.object({
  SUPABASE_DB_URL: optionalText,
  SUPABASE_SERVICE_ROLE_KEY: optionalText,
  SUPABASE_PROJECT_REF: optionalText,
  S3_ENDPOINT: optionalText,
  S3_REGION: optionalText,
  S3_ACCESS_KEY_ID: optionalText,
  S3_SECRET_ACCESS_KEY: optionalText,
  S3_BUCKET: optionalText,
  RESEND_API_KEY: optionalText,
  EMAIL_FROM: optionalText,
  PAYLOAD_EMAIL_FROM: optionalText,
  PAYLOAD_DATABASE_URL: optionalText,
  PAYLOAD_SECRET: optionalSecret,
  STRIPE_SECRET_KEY: optionalText,
  STRIPE_WEBHOOK_SECRET: optionalText,
  STORE_STRIPE_WEBHOOK_SECRET: optionalText,
  STRIPE_ACCOUNT_ID: optionalText,
  STRIPE_PRICE_ID: optionalText,
  ORDER_ACCESS_SECRET: optionalSecret,
  PICKUP_CODE_SECRET: optionalSecret,
  NERLEV_MAINTENANCE_SECRET: optionalSecret,
  NERLEV_CHECKOUT_ENABLED: z.enum(['true', 'false']).default('false'),
  NERLEV_LIVE_PAYMENTS_ENABLED: z.enum(['true', 'false']).default('false'),
  NERLEV_STORE_CHECKOUT_ENABLED: z.enum(['true', 'false']).default('false'),
  NERLEV_STORE_LIVE_PAYMENTS_ENABLED: z.enum(['true', 'false']).default('false'),
})

const parsed = serverSchema.safeParse(process.env)
if (!parsed.success)
  throw new Error(`Invalid server environment variables: ${parsed.error.message}`)

/** Server-only. An absent integration stays unavailable; it never creates mock data. */
export const serverEnv = parsed.data
