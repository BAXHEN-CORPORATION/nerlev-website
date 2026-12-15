// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StorefrontData, StoreLocale } from '../../src/modules/store/domain/types'
import { initialB01Editions, initialStorePolicy } from '../../src/modules/store/domain/defaults'

vi.mock('server-only', () => ({}))
const state = vi.hoisted(() => ({
  country: 'BR' as string | undefined,
  products: vi.fn(),
  policy: vi.fn(),
  destinations: vi.fn(),
}))
vi.mock('@/modules/launch/ui/SiteHeader', () => ({ CountryChooser: () => null }))
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => (state.country ? { value: state.country } : undefined) }),
  headers: async () => ({ get: () => 'https://unit.example.test' }),
}))
vi.mock('../../src/shared/seo/site-url', () => ({ siteUrl: () => 'https://unit.example.test' }))
vi.mock('../../src/modules/launch/infrastructure/auth', () => ({ resolveStaffPrincipal: vi.fn() }))
vi.mock('../../src/modules/commerce/infrastructure/rate-limit', () => ({
  assertCommerceRateLimit: vi.fn(),
}))
vi.mock('../../src/modules/store/infrastructure/services', () => ({
  createStoreServices: () => ({
    repository: {
      listProducts: state.products,
      getPolicy: state.policy,
      listAmazonDestinations: state.destinations,
    },
    paymentsEnabled: false,
    livePaymentsEnabled: false,
    gateway: null,
  }),
}))

import { getStorefrontData } from '../../src/modules/store/actions'
import { storeCopy } from '../../src/modules/store/content/copy'
import { StoreBuyPage } from '../../src/modules/store/ui/BuyPage'

const product = initialB01Editions.find((edition) => edition.sku === 'B01-en')!
const destination = {
  id: 'unit-market',
  sku: product.sku,
  country: 'BR',
  url: 'https://www.amazon.com.br/dp/UNITTEST',
  editionTitle: 'Unit English edition',
  verified: true,
}
function dataFor(locale: StoreLocale): StorefrontData {
  return {
    locale,
    country: 'BR',
    products: [product],
    amazonAvailableSkus: [product.sku],
    amazonPurchases: [{ ...destination }],
    settings: {
      publicationStatus: 'draft',
      checkoutAvailable: false,
      audienceAvailable: false,
      termsVersion: null,
      privacyVersion: null,
      freeShippingThresholdMinor: 4000,
      dispatchBusinessDays: 5,
      registered: false,
    },
  }
}
beforeEach(() => {
  state.country = 'BR'
  state.products.mockReset().mockResolvedValue(structuredClone(initialB01Editions))
  state.policy.mockReset().mockResolvedValue(structuredClone(initialStorePolicy))
  state.destinations.mockReset().mockResolvedValue([{ ...destination }])
})
afterEach(cleanup)

describe('international book access is independent from personal data and newsletter readiness', () => {
  it.each<StoreLocale>(['pt', 'en', 'es', 'fr'])(
    '%s provides the verified edition link without a form while newsletter collection is closed',
    (locale) => {
      const { container } = render(<StoreBuyPage data={dataFor(locale)} product={product} />)
      const c = storeCopy(locale)
      const link = screen.getByRole('link', { name: `${c.amazonContinue} ↗` })
      expect(link.getAttribute('href')).toBe(destination.url)
      expect(link.getAttribute('rel')).toContain('noreferrer')
      expect(container.querySelector('form')).toBeNull()
      expect(container.querySelector('input')).toBeNull()
      expect(screen.getByText(c.unavailable)).toBeTruthy()
      expect(screen.getByRole('link', { name: c.news }).getAttribute('href')).toBe(
        `/${locale}/loja/novidades`,
      )
    },
  )
  it('does not expose Amazon in Portugal even if a stale projection contains a foreign destination', () => {
    const data = { ...dataFor('pt'), country: 'PT' }
    render(<StoreBuyPage data={data} product={product} />)
    expect(screen.queryByRole('link', { name: /Amazon/ })).toBeNull()
  })
  it.each(['missing', 'country', 'edition'])(
    'does not use a %s destination or fall back to the old availability list',
    (failure) => {
      const data = dataFor('pt')
      data.amazonPurchases =
        failure === 'missing'
          ? []
          : [{ ...destination, ...(failure === 'country' ? { country: 'US' } : { sku: 'B01-fr' }) }]
      render(<StoreBuyPage data={data} product={product} />)
      expect(screen.queryByRole('link', { name: /Amazon/ })).toBeNull()
      expect(screen.getByText(storeCopy('pt').noDestination)).toBeTruthy()
    },
  )
})

describe('server marketplace projection', () => {
  it('publishes the verified URL without opening checkout or audience collection', async () => {
    const data = await getStorefrontData('pt')
    expect(data.settings.audienceAvailable).toBe(false)
    expect(data.settings.checkoutAvailable).toBe(false)
    expect(data.amazonPurchases).toEqual([
      {
        sku: product.sku,
        country: 'BR',
        url: destination.url,
        editionTitle: destination.editionTitle,
      },
    ])
  })
  it.each(['PT', undefined])('does not resolve a destination for country %s', async (country) => {
    state.country = country
    expect((await getStorefrontData('pt')).amazonPurchases).toEqual([])
    expect(state.destinations).not.toHaveBeenCalled()
  })
  it.each([
    { verified: false },
    { country: 'US' },
    { sku: 'UNKNOWN-EDITION' },
    { url: 'https://attacker.example.test/dp/UNITTEST' },
    { url: 'https://user:password@www.amazon.com.br/dp/UNITTEST' },
  ])('does not publish revoked, mismatched or unsafe destinations: %j', async (change) => {
    state.destinations.mockResolvedValue([{ ...destination, ...change }])
    expect((await getStorefrontData('pt')).amazonPurchases).toEqual([])
  })
  it.each([{ listed: false }, { status: 'draft' }])(
    'does not publish a destination for a hidden edition: %j',
    async (change) => {
      state.products.mockResolvedValue([{ ...product, ...change }])
      expect((await getStorefrontData('pt')).amazonPurchases).toEqual([])
    },
  )
  it('fails closed when the destination lookup is unavailable', async () => {
    state.destinations.mockRejectedValue(new Error('Unit storage unavailable'))
    expect((await getStorefrontData('pt')).amazonPurchases).toEqual([])
  })
  it('does not use a fallback catalogue to authorise an edition when the real catalogue is unavailable', async () => {
    state.products.mockRejectedValue(new Error('Unit catalogue unavailable'))
    expect((await getStorefrontData('pt')).amazonPurchases).toEqual([])
  })
})
