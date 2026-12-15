// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StoreRepository, StoreServices } from '../../src/modules/store/application/ports'
import type {
  StoreAttempt,
  StoreContractDocument,
  StoreCheckoutInput,
  StorefrontData,
  StoreLocale,
  StoreOrder,
  StorePolicy,
} from '../../src/modules/store/domain/types'

vi.mock('server-only', () => ({}))
const actions = vi.hoisted(() => ({ quote: vi.fn(), checkout: vi.fn() }))
vi.mock('../../src/modules/store/actions', () => ({
  quoteCart: actions.quote,
  beginStoreCheckout: actions.checkout,
}))
vi.mock('@/modules/launch/ui/SiteHeader', () => ({ CountryChooser: () => null }))

import { startStoreCheckout } from '../../src/modules/store/application/use-cases'
import { storeAudienceConsent } from '../../src/modules/store/content/audience-consent'
import { storeCopy } from '../../src/modules/store/content/copy'
import { initialB01Product, initialStorePolicy } from '../../src/modules/store/domain/defaults'
import { publicStoreQuote } from '../../src/modules/store/domain/projections'
import { buildStoreQuote } from '../../src/modules/store/domain/shipping'
import { createStoreSecurity } from '../../src/modules/store/infrastructure/security'
import { StoreCartPage } from '../../src/modules/store/ui/CartPage'
import { writeStoreCart } from '../../src/modules/store/ui/cart-state'

const now = new Date('2026-12-15T12:00:00Z')
const address = {
  recipientName: 'Unit Reader',
  line1: 'Unit street 1',
  postalCode: '1000-001',
  city: 'Lisboa',
  country: 'PT' as const,
}
function fixture(locale: StoreLocale, audienceAvailable: boolean) {
  const policy: StorePolicy = {
    ...structuredClone(initialStorePolicy),
    publicationStatus: 'published',
    checkoutEnabled: true,
    legalReady: true,
    acceptsAudience: audienceAvailable,
    termsVersion: 'unit-terms-v1',
    privacyVersion: 'unit-privacy-v1',
    senderAddress: address,
    shipping: {
      ...initialStorePolicy.shipping,
      confirmed: true,
      packagingWeightGrams: 150,
      maxBooksPerParcel: 10,
    },
  }
  const products = [
    { ...initialB01Product, weightGrams: 118, inventoryConfirmed: true, availableQuantity: 3 },
  ]
  const quote = buildStoreQuote(
    products,
    policy,
    { lines: [{ sku: 'B01-pt', quantity: 1 }], country: 'PT', locale },
    now,
    { id: '00000000-0000-4000-8000-000000000001' },
  )
  const data: StorefrontData = {
    locale,
    country: 'PT',
    products,
    settings: {
      publicationStatus: 'published',
      checkoutAvailable: true,
      audienceAvailable,
      termsVersion: policy.termsVersion,
      privacyVersion: policy.privacyVersion,
      freeShippingThresholdMinor: 4000,
      dispatchBusinessDays: 5,
      registered: false,
    },
  }
  return { data, policy, quote }
}
async function openCheckout(data: StorefrontData) {
  writeStoreCart([{ sku: 'B01-pt', quantity: 1 }])
  const view = render(<StoreCartPage data={data} />)
  fireEvent.click(screen.getByRole('button', { name: storeCopy(data.locale).quote }))
  await screen.findByRole('heading', { name: storeCopy(data.locale).summary })
  return view
}
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  localStorage.clear()
  actions.quote.mockReset()
  actions.checkout.mockReset()
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.useRealTimers()
})

describe('checkout newsletter consent is independent from a postal purchase', () => {
  it.each<StoreLocale>(['pt', 'en', 'es', 'fr'])(
    'keeps the quoted %s document and its UTF-8 download when the parent policy changes',
    async (locale) => {
      const { data, quote } = fixture(locale, false)
      const document: StoreContractDocument = {
        kind: 'terms',
        locale,
        version: 'snapshot-terms-v1',
        title: `Unit document ${locale}`,
        text: `Exact public snapshot ${locale}\nAção, édition, información — €10.\nOnly the accepted version.`,
        sha256: 'c'.repeat(64),
      }
      quote.legalDocuments = [document]
      actions.quote.mockResolvedValue({ ok: true, data: publicStoreQuote(quote) })
      const view = await openCheckout(data)
      const summary = view.container.querySelector('summary')
      expect(summary).not.toBeNull()
      fireEvent.click(summary!)
      const download = screen.getByRole('link', { name: /\(\.txt\)/ })
      expect(download.getAttribute('download')).toBe(`nerlev-terms-${locale}-snapshot-terms-v1.txt`)
      const href = download.getAttribute('href')!
      expect(href.startsWith('data:text/plain;charset=utf-8,')).toBe(true)
      expect(decodeURIComponent(href.slice(href.indexOf(',') + 1))).toBe(document.text)
      const preview = screen.getByText(document.text.replace(/\s+/g, ' '))
      expect(preview.textContent).toBe(document.text)
      expect((preview as HTMLElement).style.whiteSpace).toBe('pre-wrap')
      expect((preview as HTMLElement).style.overflowWrap).toBe('anywhere')
      view.rerender(
        <StoreCartPage
          data={{ ...data, settings: { ...data.settings, termsVersion: 'later-policy-v2' } }}
        />,
      )
      expect(download.getAttribute('href')).toBe(href)
      expect(screen.queryByText(/later-policy-v2/)).toBeNull()
      expect(screen.getByText(/snapshot-terms-v1/)).toBeTruthy()
    },
  )

  it.each<StoreLocale>(['pt', 'en', 'es', 'fr'])(
    'shows the same newsletter hint as the server snapshot in %s, initially unchecked',
    async (locale) => {
      const { data, quote } = fixture(locale, true)
      actions.quote.mockResolvedValue({ ok: true, data: publicStoreQuote(quote) })
      await openCheckout(data)
      const consent = storeAudienceConsent(locale, 'newsletter')
      const marketing = screen.getByRole('checkbox', {
        name: (value) => value.startsWith(consent.marketingLabel),
      }) as HTMLInputElement
      expect(marketing.checked).toBe(false)
      expect(screen.getByText(consent.marketingHint)).toBeTruthy()
      expect(screen.queryByText(storeAudienceConsent(locale, 'amazon').marketingHint)).toBeNull()
    },
  )

  it('omits unavailable marketing and still submits a valid purchase with no opt-in', async () => {
    const { data, quote } = fixture('pt', false)
    const c = storeCopy('pt')
    actions.quote.mockResolvedValue({ ok: true, data: publicStoreQuote(quote) })
    // Keep navigation local: this test inspects the action payload, not a Stripe redirect.
    actions.checkout.mockResolvedValue({ ok: false, code: 'unavailable' })
    await openCheckout(data)
    expect(screen.queryByText(storeAudienceConsent('pt', 'newsletter').marketingLabel)).toBeNull()
    expect(document.querySelector('input[name="marketing"]')).toBeNull()
    for (const [label, value] of [
      [c.name, 'Unit Reader'],
      [c.email, 'reader@example.test'],
      [c.recipient, address.recipientName],
      [c.line1, address.line1],
      [c.postal, address.postalCode],
      [c.city, address.city],
    ])
      fireEvent.change(screen.getByLabelText(label!), { target: { value } })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: c.checkout }))
    await waitFor(() => expect(actions.checkout).toHaveBeenCalledOnce())
    expect(actions.checkout.mock.calls[0]?.[0]).toMatchObject({
      email: 'reader@example.test',
      acceptedTermsVersion: quote.termsVersion,
      marketingConsent: false,
    })
  })

  it('the real checkout use case reaches the gateway with audience disabled and never registers marketing', async () => {
    const { policy, quote } = fixture('pt', false)
    const order: StoreOrder = {
      id: 'unit-order',
      reference: 'UNIT-REF',
      name: 'Unit Reader',
      email: 'reader@example.test',
      address,
      locale: 'pt',
      quote,
      paymentStatus: 'unpaid',
      fulfillmentStatus: 'awaiting_payment',
      livemode: false,
      refundedMinor: 0,
      createdAt: now.toISOString(),
      shipments: [],
    }
    const attempt: StoreAttempt = {
      id: 'unit-attempt',
      orderId: order.id,
      operationId: '00000000-0000-4000-8000-000000000002',
      expiresAtEpoch: Math.floor(now.getTime() / 1000) + 3600,
      status: 'creation_pending',
      checkoutSessionId: null,
      checkoutUrl: null,
      livemode: false,
      returnUrl: 'https://store.example.test/pt/loja/pagamento',
      cancelUrl: 'https://store.example.test/pt/loja/carrinho',
    }
    const repository = {
      getPolicy: vi.fn(async () => policy),
      prepareCheckout: vi.fn(async () => ({ order, attempt })),
      attachCheckout: vi.fn(async () => {}),
      registerAudience: vi.fn(),
    }
    const createCheckout = vi.fn(async () => ({
      id: 'cs_test_unit_consent',
      url: 'https://checkout.stripe.com/unit-consent',
    }))
    const services: StoreServices = {
      repository: repository as unknown as StoreRepository,
      security: createStoreSecurity('unit-only-access-secret-never-real-123456'),
      siteUrl: 'https://store.example.test',
      paymentsEnabled: true,
      livePaymentsEnabled: false,
      now: () => now,
      gateway: {
        livemode: false,
        createCheckout,
        getCheckout: vi.fn(),
        verifyEvent: vi.fn(),
        resolveEvent: vi.fn(),
      },
    }
    const input: StoreCheckoutInput = {
      quoteId: quote.id,
      name: order.name,
      email: order.email,
      address,
      locale: 'pt',
      acceptedTermsVersion: quote.termsVersion,
      marketingConsent: false,
      operationId: attempt.operationId,
    }
    const result = await startStoreCheckout(services, input)
    expect(result.checkoutUrl).toBe('https://checkout.stripe.com/unit-consent')
    expect(createCheckout).toHaveBeenCalledOnce()
    expect(repository.prepareCheckout).toHaveBeenCalledWith(
      input,
      expect.any(Object),
      false,
      expect.any(Number),
      expect.any(String),
    )
    expect(repository.attachCheckout).toHaveBeenCalledWith(
      attempt.id,
      'cs_test_unit_consent',
      result.checkoutUrl,
    )
    expect(repository.registerAudience).not.toHaveBeenCalled()
  })
})
