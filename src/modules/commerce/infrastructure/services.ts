import 'server-only'
import { createPayloadLaunchDirectory } from '@/modules/launch/infrastructure/payload-directory'
import { siteUrl } from '@/shared/seo/site-url'
import type { CommerceServices } from '../application/ports'
import { createSupabaseCommerceRepository } from './supabase-commerce.repository'
import { createCommerceSecurity } from './security'
import { createStripePaymentGateway } from './stripe-payment-gateway'
import { isCheckoutConfigured } from './config'

export function createCommerceServices(): CommerceServices {
  const env = process.env
  const security = createCommerceSecurity(
    env.ORDER_ACCESS_SECRET ?? '',
    env.PICKUP_CODE_SECRET ?? '',
  )
  const gateway =
    env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET
      ? createStripePaymentGateway({
          secretKey: env.STRIPE_SECRET_KEY,
          webhookSecret: env.STRIPE_WEBHOOK_SECRET,
          accountId: env.STRIPE_ACCOUNT_ID,
          priceId: env.STRIPE_PRICE_ID,
        })
      : null
  return {
    directory: createPayloadLaunchDirectory(),
    repository: createSupabaseCommerceRepository(),
    gateway,
    security,
    siteUrl: siteUrl(),
    paymentsEnabled: isCheckoutConfigured(),
    livePaymentsEnabled: env.NERLEV_LIVE_PAYMENTS_ENABLED === 'true',
    now: () => new Date(),
  }
}
