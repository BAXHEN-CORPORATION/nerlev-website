import 'server-only'
import { siteUrl } from '@/shared/seo/site-url'
import type { StoreServices } from '../application/ports'
import { createStoreSecurity } from './security'
import { createStoreRepository } from './repository'
import { createStoreStripeGateway } from './stripe'
import { isStoreCheckoutConfigured } from './config'

export function createStoreServices(): StoreServices {
  const env = process.env
  const security = createStoreSecurity(env.ORDER_ACCESS_SECRET ?? '')
  const origin = siteUrl()
  return {
    security,
    siteUrl: origin,
    repository: createStoreRepository({ security, siteUrl: origin }),
    gateway:
      env.STRIPE_SECRET_KEY && env.STORE_STRIPE_WEBHOOK_SECRET
        ? createStoreStripeGateway({
            secretKey: env.STRIPE_SECRET_KEY,
            webhookSecret: env.STORE_STRIPE_WEBHOOK_SECRET,
            accountId: env.STRIPE_ACCOUNT_ID,
          })
        : null,
    paymentsEnabled: isStoreCheckoutConfigured(),
    livePaymentsEnabled: env.NERLEV_STORE_LIVE_PAYMENTS_ENABLED === 'true',
    now: () => new Date(),
  }
}
