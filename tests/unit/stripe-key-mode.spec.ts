import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import Stripe from 'stripe'
import { stripeKeyMode } from '../../src/shared/infrastructure/stripe/key-mode'
import { isCheckoutConfigured } from '../../src/modules/commerce/infrastructure/config'
import { createStripePaymentGateway } from '../../src/modules/commerce/infrastructure/stripe-payment-gateway'
import { isStoreCheckoutConfigured } from '../../src/modules/store/infrastructure/config'
import { createStoreStripeGateway } from '../../src/modules/store/infrastructure/stripe'

const configured = {
  NERLEV_CHECKOUT_ENABLED: 'true',
  NERLEV_LIVE_PAYMENTS_ENABLED: 'true',
  NERLEV_STORE_CHECKOUT_ENABLED: 'true',
  NERLEV_STORE_LIVE_PAYMENTS_ENABLED: 'true',
  STRIPE_WEBHOOK_SECRET: 'whsec_unit_only_not_real',
  STORE_STRIPE_WEBHOOK_SECRET: 'whsec_unit_only_not_real',
  NEXT_PUBLIC_SUPABASE_URL: 'https://unit.example.test',
  SUPABASE_SERVICE_ROLE_KEY: 'unit',
  ORDER_ACCESS_SECRET: 'unit-secret-only-length-over-32-characters',
  PICKUP_CODE_SECRET: 'unit-pickup-only-length-over-32-characters',
  NEXT_PUBLIC_SITE_URL: 'https://store.example.test',
}
const keys = [
  ['sk_live_unit_only_not_real', 'live'],
  ['rk_live_unit_only_not_real', 'live'],
  ['sk_test_unit_only_not_real', 'test'],
  ['rk_test_unit_only_not_real', 'test'],
] as const
const invalidKeys = [
  '',
  'pk_live_unit_only_not_real',
  'pk_test_unit_only_not_real',
  'whsec_unit_only_not_real',
  'unrecognized',
  'rk_live_',
  'rk_production_unit',
  'sk_org_live_unit',
  ' rk_live_unit',
  'rk_live_unit\n',
  'rk_live_unit invalid',
]
afterEach(() => vi.unstubAllEnvs())
function configure(key: string) {
  for (const [name, value] of Object.entries(configured)) vi.stubEnv(name, value)
  vi.stubEnv('STRIPE_SECRET_KEY', key)
}

describe('account secret-key modes and independent payment gates', () => {
  it.each(keys)('classifies %s and accepts its configured mode', (key, mode) => {
    configure(key)
    expect(stripeKeyMode(key)).toBe(mode)
    expect(isCheckoutConfigured()).toBe(true)
    expect(isStoreCheckoutConfigured()).toBe(true)
  })
  it.each(invalidKeys)('rejects invalid or non-account key %j in both gates', (key) => {
    configure(key)
    expect(stripeKeyMode(key)).toBeNull()
    expect(isCheckoutConfigured()).toBe(false)
    expect(isStoreCheckoutConfigured()).toBe(false)
  })
  it('rejects an absent key', () => {
    expect(stripeKeyMode(undefined)).toBeNull()
  })
  it.each(keys.filter(([, mode]) => mode === 'live'))(
    '%s cannot bypass either disabled live gate',
    (key) => {
      configure(key)
      vi.stubEnv('NERLEV_LIVE_PAYMENTS_ENABLED', 'false')
      vi.stubEnv('NERLEV_STORE_LIVE_PAYMENTS_ENABLED', 'false')
      expect(isCheckoutConfigured()).toBe(false)
      expect(isStoreCheckoutConfigured()).toBe(false)
    },
  )
  it('restricted keys preserve the existing HTTPS restriction for live mode', () => {
    configure('rk_live_unit_only_not_real')
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://127.0.0.1:4521')
    expect(isCheckoutConfigured()).toBe(false)
    expect(isStoreCheckoutConfigured()).toBe(false)
    vi.stubEnv('STRIPE_SECRET_KEY', 'rk_test_unit_only_not_real')
    expect(isCheckoutConfigured()).toBe(true)
    expect(isStoreCheckoutConfigured()).toBe(true)
  })
  it('restricted keys do not open either disabled checkout gate', () => {
    configure('rk_live_unit_only_not_real')
    vi.stubEnv('NERLEV_CHECKOUT_ENABLED', 'false')
    vi.stubEnv('NERLEV_STORE_CHECKOUT_ENABLED', 'false')
    expect(isCheckoutConfigured()).toBe(false)
    expect(isStoreCheckoutConfigured()).toBe(false)
  })
})

describe.each([
  ['legacy', 'nerlev', createStripePaymentGateway],
  ['store', 'nerlev_store', createStoreStripeGateway],
] as const)('%s gateway classifies keys without network calls', (_name, product, createGateway) => {
  const secret = 'whsec_key_mode_unit_only_not_real'
  const stripe = new Stripe('sk_test_key_mode_unit_only_not_real')
  it.each(keys)('%s accepts signed events only from its own mode', (key, mode) => {
    const gateway = createGateway({ secretKey: key, webhookSecret: secret })
    const livemode = mode === 'live'
    expect(gateway.livemode).toBe(livemode)
    function signedBody(eventLive: boolean) {
      const body = JSON.stringify({
        id: 'evt_unit_key_mode',
        object: 'event',
        type: 'checkout.session.completed',
        created: Math.floor(Date.now() / 1000),
        livemode: eventLive,
        data: {
          object: {
            id: 'cs_unit_key_mode',
            object: 'checkout.session',
            metadata: { product, order_id: 'order-unit', attempt_id: 'attempt-unit' },
          },
        },
      })
      return {
        body,
        signature: stripe.webhooks.generateTestHeaderString({ payload: body, secret }),
      }
    }
    const own = signedBody(livemode)
    expect(gateway.verifyEvent(own.body, own.signature).livemode).toBe(livemode)
    const other = signedBody(!livemode)
    expect(() => gateway.verifyEvent(other.body, other.signature)).toThrow('environment mismatch')
  })
  it.each(invalidKeys)('rejects invalid key %j before constructing a gateway', (key) => {
    expect(() => createGateway({ secretKey: key, webhookSecret: secret })).toThrow('unavailable')
  })
})
