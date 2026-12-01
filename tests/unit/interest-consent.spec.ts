import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
const rpc = vi.hoisted(() => vi.fn())
vi.mock('@/shared/infrastructure/supabase/client', () => ({
  createServiceRoleSupabaseClient: () => ({ rpc }),
}))
import { registerInterest } from '../../src/modules/commerce/application/use-cases'
import { interestSchema } from '../../src/modules/commerce/application/schemas'
import { createSupabaseCommerceRepository } from '../../src/modules/commerce/infrastructure/supabase-commerce.repository'
import { INTEREST_CONSENT_TEXT_VERSION } from '../../src/modules/commerce/domain/interest-consent'
import { launchCopy } from '../../src/modules/launch/content/copy'
import type { CommerceServices } from '../../src/modules/commerce/application/ports'
import type {
  CommerceLocale,
  InterestInput,
  RegisteredInterestInput,
  SalesOffer,
} from '../../src/modules/commerce/domain/types'

const offer: SalesOffer = {
  id: 'interest-offer',
  revision: 1,
  bookCode: 'S01',
  bookTitle: 'Livro de exemplo',
  editionLanguage: 'pt',
  unitAmountMinor: 1000,
  currency: 'EUR',
  marketCountry: 'PT',
  closesOn: '2026-12-25',
  closingAt: null,
  termsVersion: null,
  privacyVersion: 'privacy-server-v2',
  status: 'draft',
  legalReady: false,
  paymentEnabled: false,
}
function services(privacyVersion: string | null = offer.privacyVersion): CommerceServices {
  return {
    repository: createSupabaseCommerceRepository(),
    directory: {
      getOffer: vi.fn().mockResolvedValue({ ...offer, privacyVersion }),
      getPickupPoint: vi.fn(),
      getCampaign: vi.fn(),
      listActivePickupPoints: vi.fn(),
    },
  } as unknown as CommerceServices
}
function submission(
  kind: InterestInput['kind'] = 'country_news',
  locale: CommerceLocale = 'pt',
  marketingConsent = false,
): InterestInput {
  const common = {
    email: 'Parent@Example.COM',
    locale,
    marketingConsent,
    operationId: randomUUID(),
  }
  return kind === 'portugal_interest'
    ? { ...common, kind, country: 'PT', name: 'Adulto de exemplo', quantity: 2 }
    : { ...common, kind, country: 'BR' }
}
function rpcInput(): RegisteredInterestInput {
  const args = rpc.mock.calls[0]?.[1]
  // Supabase serializes this object as JSON; inspect the actual repository boundary.
  return JSON.parse(JSON.stringify(args)).p_input as RegisteredInterestInput
}
beforeEach(() => {
  rpc.mockReset()
  rpc.mockResolvedValue({ data: { reference: 'R-PERSISTED' }, error: null })
})

describe('server-owned interest consent evidence', () => {
  const cases = (['pt', 'en', 'es', 'fr'] as const).flatMap((locale) =>
    (['portugal_interest', 'country_news'] as const).flatMap((kind) =>
      [false, true].map((marketingConsent) => ({ locale, kind, marketingConsent })),
    ),
  )
  it.each(cases)(
    'persists validated $kind / $locale / marketing=$marketingConsent with the exact displayed consent text',
    async ({ locale, kind, marketingConsent }) => {
      const parsed = interestSchema.parse(submission(kind, locale, marketingConsent))
      const result = await registerInterest(services(), parsed)
      expect(result).toEqual({ accepted: true, receiptReference: 'R-PERSISTED' })
      expect(rpc).toHaveBeenCalledOnce()
      expect(rpc.mock.calls[0]?.[0]).toBe('register_launch_interest')
      const stored = rpcInput(),
        shown = launchCopy(locale)
      expect(stored.privacyVersion).toBe('privacy-server-v2')
      expect(stored.email).toBe('parent@example.com')
      expect(stored.kind).toBe(kind)
      expect(stored.country).toBe(kind === 'portugal_interest' ? 'PT' : 'BR')
      expect(stored.locale).toBe(locale)
      expect(stored.marketingConsent).toBe(marketingConsent)
      expect(stored.consent).toEqual({
        textVersion: INTEREST_CONSENT_TEXT_VERSION,
        locale,
        purpose: kind,
        notice: kind === 'portugal_interest' ? shown.freeNote : shown.newsText,
        submitLabel: kind === 'portugal_interest' ? shown.submitInterest : shown.noInternational,
        marketing: { label: shown.newsletter, hint: shown.newsletterHint },
      })
      if (kind === 'portugal_interest')
        expect(stored).toMatchObject({ quantity: 2, name: 'Adulto de exemplo' })
      else expect(stored).not.toHaveProperty('quantity')
      expect(stored).not.toHaveProperty('createdAt')
    },
  )

  it.each(['privacyVersion', 'consent'])(
    'keeps the public schema strict and rejects client-owned %s',
    (field) => {
      expect(interestSchema.safeParse({ ...submission(), [field]: 'client-forgery' }).success).toBe(
        false,
      )
      expect(rpc).not.toHaveBeenCalled()
    },
  )

  it('overwrites forged evidence even for an unsafe internal cast, using the current server offer and locale copy', async () => {
    const forged = {
      ...submission('country_news', 'fr', true),
      privacyVersion: 'client-forgery',
      consent: {
        textVersion: 'forged',
        locale: 'pt',
        purpose: 'portugal_interest',
        marketing: { label: 'forged' },
      },
    }
    await registerInterest(services('privacy-current-v3'), forged as unknown as InterestInput)
    const stored = rpcInput()
    expect(stored.privacyVersion).toBe('privacy-current-v3')
    expect(stored.consent.textVersion).toBe(INTEREST_CONSENT_TEXT_VERSION)
    expect(stored.consent.locale).toBe('fr')
    expect(stored.consent.purpose).toBe('country_news')
    expect(stored.consent.marketing.label).toBe(launchCopy('fr').newsletter)
    expect(JSON.stringify(stored)).not.toContain('client-forgery')
    expect(JSON.stringify(stored)).not.toContain('"forged"')
  })

  it.each([null, '', '  ', 'privacy-draft', 'RASCUNHO-v1'])(
    'does not persist any opt-in when the server privacy version is unpublished: %s',
    async (privacyVersion) => {
      const forged = {
        ...submission('country_news', 'en', true),
        privacyVersion: 'published-client-value',
      }
      await expect(
        registerInterest(services(privacyVersion), forged as InterestInput),
      ).rejects.toThrow('unavailable')
      expect(rpc).not.toHaveBeenCalled()
    },
  )

  it('does not coerce a client consent string or accept an unsupported locale', () => {
    expect(interestSchema.safeParse({ ...submission(), marketingConsent: 'true' }).success).toBe(
      false,
    )
    expect(interestSchema.safeParse({ ...submission(), locale: 'it' }).success).toBe(false)
    expect(rpc).not.toHaveBeenCalled()
  })
})
