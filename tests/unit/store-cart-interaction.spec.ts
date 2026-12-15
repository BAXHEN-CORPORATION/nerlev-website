// @vitest-environment jsdom

import { createElement } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  PublicStoreQuote,
  StorefrontData,
  StoreProduct,
  StoreQuoteInput,
  StoreResult,
} from '../../src/modules/store/domain/types'

const actions = vi.hoisted(() => ({ quote: vi.fn(), checkout: vi.fn(), audience: vi.fn() }))
vi.mock('../../src/modules/store/actions', () => ({
  quoteCart: actions.quote,
  beginStoreCheckout: actions.checkout,
  submitStoreAudience: actions.audience,
}))
// The delivery country is supplied by the isolated server fixture; changing it is outside this cart test.
vi.mock('@/modules/launch/ui/SiteHeader', () => ({ CountryChooser: () => null }))
import { StoreBuyPage } from '../../src/modules/store/ui/BuyPage'
import { StoreCartPage } from '../../src/modules/store/ui/CartPage'
import { storeCopy, storeMoney } from '../../src/modules/store/content/copy'

const product: StoreProduct = {
  sku: 'B01-pt',
  bookCode: 'B01',
  slug: 'when-i-am-afraid-davi',
  title: 'Quando tenho medo',
  subtitle: 'Uma história de Davi',
  editionLanguage: 'pt',
  coverSrc: '/books/b01/cover.webp',
  unitAmountMinor: 1000,
  currency: 'EUR',
  saleKind: 'stock',
  status: 'active',
  listed: true,
  domesticEnabled: true,
  revision: 1,
  weightGrams: 100,
  inventoryConfirmed: true,
  availableQuantity: 8,
  dispatchBusinessDays: 5,
  preorderReleaseAt: null,
  preorderGroup: null,
}
const data: StorefrontData = {
  locale: 'pt',
  country: 'PT',
  products: [product],
  amazonAvailableSkus: [],
  settings: {
    publicationStatus: 'published',
    checkoutAvailable: true,
    audienceAvailable: true,
    termsVersion: 'settings-terms-v1',
    privacyVersion: 'privacy-fixture-v1',
    freeShippingThresholdMinor: 4000,
    dispatchBusinessDays: 5,
    registered: false,
  },
}
const c = storeCopy('pt')
function quoteFor(input: StoreQuoteInput, revision: number): PublicStoreQuote {
  const quantity = input.lines[0]!.quantity
  // Deliberately different shipping amounts prove that the interface uses the server quote.
  const shipping = revision === 1 ? 1234 : 600
  return {
    id: `00000000-0000-4000-8000-${String(revision).padStart(12, '0')}`,
    policyRevision: revision,
    locale: 'pt',
    country: 'PT',
    expiresAt: new Date(Date.now() + 600000).toISOString(),
    booksSubtotalMinor: quantity * 1000,
    shippingTotalMinor: shipping,
    totalMinor: quantity * 1000 + shipping,
    currency: 'EUR',
    termsVersion: `quote-terms-v${revision}`,
    privacyVersion: 'privacy-fixture-v1',
    lines: [
      {
        sku: product.sku,
        bookCode: 'B01',
        title: product.title,
        editionLanguage: 'pt',
        revision: 1,
        quantity,
        unitAmountMinor: 1000,
        saleKind: 'stock',
        weightGrams: 100,
        dispatchBusinessDays: 5,
        preorderReleaseAt: null,
        dispatchGroup: 'stock',
      },
    ],
    shipments: [
      {
        key: 'stock-1',
        dispatchGroup: 'stock',
        allocations: [{ sku: product.sku, quantity }],
        saleKind: 'stock',
        dispatchBusinessDays: 5,
        preorderReleaseAt: null,
        weightGrams: quantity * 100 + 50,
        customerChargeMinor: shipping,
        service: 'editorial_normal',
      },
    ],
  }
}
beforeEach(() => {
  localStorage.clear()
  actions.quote.mockReset()
  actions.checkout.mockReset()
  actions.audience.mockReset()
  let revision = 0
  actions.quote.mockImplementation(async (input: StoreQuoteInput) => ({
    ok: true,
    data: quoteFor(input, ++revision),
  }))
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('isolated B01 postal purchase interaction', () => {
  it('adds an edition, invalidates a changed cart, reviews server totals, validates address/terms and retries without persisting personal data or sending prices', async () => {
    const buy = render(createElement(StoreBuyPage, { data, product }))
    fireEvent.change(screen.getByRole('spinbutton', { name: c.quantity }), {
      target: { value: '2' },
    })
    fireEvent.click(screen.getByRole('button', { name: c.add }))
    expect(screen.getByText(c.added)).toBeTruthy()
    expect(JSON.parse(localStorage.getItem('nerlev-store-cart-v1')!)).toEqual([
      { sku: product.sku, quantity: 2 },
    ])
    buy.unmount()

    render(createElement(StoreCartPage, { data }))
    fireEvent.click(screen.getByRole('button', { name: c.quote }))
    await screen.findByRole('heading', { name: c.summary })
    expect(actions.quote).toHaveBeenLastCalledWith({
      lines: [{ sku: product.sku, quantity: 2 }],
      country: 'PT',
      locale: 'pt',
    })
    const summary = screen.getByRole('heading', { name: c.summary }).closest('section')!
    expect(within(summary).getByText(storeMoney(3234, 'pt').replace(/\s/g, ' '))).toBeTruthy()
    const firstTerms = screen.getByRole('checkbox', { name: /Li e aceito/ }) as HTMLInputElement
    expect(firstTerms.checked).toBe(false)
    fireEvent.click(firstTerms)

    fireEvent.change(screen.getByRole('spinbutton', { name: c.quantity }), {
      target: { value: '3' },
    })
    expect(screen.queryByRole('heading', { name: c.summary })).toBeNull()
    expect(actions.checkout).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: c.quote }))
    await screen.findByRole('heading', { name: c.summary })
    expect(actions.quote).toHaveBeenLastCalledWith({
      lines: [{ sku: product.sku, quantity: 3 }],
      country: 'PT',
      locale: 'pt',
    })
    const secondSummary = screen.getByRole('heading', { name: c.summary }).closest('section')!
    expect(within(secondSummary).getByText(storeMoney(3600, 'pt').replace(/\s/g, ' '))).toBeTruthy()
    const checkoutButton = screen.getByRole('button', { name: c.checkout }) as HTMLButtonElement
    const terms = screen.getByRole('checkbox', { name: /Li e aceito/ }) as HTMLInputElement
    expect(checkoutButton.disabled).toBe(true)
    expect(terms.checked).toBe(false)
    fireEvent.click(terms)
    fireEvent.click(checkoutButton)
    expect(actions.checkout).not.toHaveBeenCalled()

    const fill = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } })
    fill(c.name, 'Adulto de teste')
    fill(c.email, 'adult@example.com')
    fill(c.recipient, 'Destinatário de teste')
    fill(c.line1, 'Rua de exemplo, 1')
    fill(c.postal, '9000-001')
    fill(c.city, 'Funchal')
    const form = checkoutButton.closest('form')!
    expect(form.checkValidity()).toBe(true)
    const marketing = screen.getByRole('checkbox', {
      name: /Quero receber por email/,
    }) as HTMLInputElement
    expect(marketing.checked).toBe(false)
    let rejectAttempt: (error: Error) => void = () => {
      throw new Error('Checkout did not start')
    }
    actions.checkout.mockImplementationOnce(
      () =>
        new Promise<StoreResult<{ url: string; reference: string }>>((_, reject) => {
          rejectAttempt = reject
        }),
    )
    actions.checkout.mockResolvedValueOnce({ ok: false, code: 'unavailable' })
    fireEvent.click(checkoutButton)
    await waitFor(() => expect(actions.checkout).toHaveBeenCalledTimes(1))
    expect(
      (screen.getByRole('spinbutton', { name: c.quantity }) as HTMLInputElement).disabled,
    ).toBe(true)
    const payload = actions.checkout.mock.calls[0]![0]
    expect(payload).toEqual({
      quoteId: '00000000-0000-4000-8000-000000000002',
      name: 'Adulto de teste',
      email: 'adult@example.com',
      locale: 'pt',
      address: {
        recipientName: 'Destinatário de teste',
        line1: 'Rua de exemplo, 1',
        line2: '',
        postalCode: '9000-001',
        city: 'Funchal',
        country: 'PT',
      },
      acceptedTermsVersion: 'quote-terms-v2',
      marketingConsent: false,
      operationId: expect.any(String),
      website: '',
    })
    expect(payload).not.toHaveProperty('price')
    expect(payload).not.toHaveProperty('totalMinor')
    expect(payload).not.toHaveProperty('shippingTotalMinor')
    await act(async () => {
      rejectAttempt(new Error('Uncertain network outcome'))
    })
    await screen.findByRole('alert')
    expect((screen.getByLabelText(c.email) as HTMLInputElement).value).toBe('adult@example.com')
    fireEvent.click(checkoutButton)
    await waitFor(() => expect(actions.checkout).toHaveBeenCalledTimes(2))
    expect(actions.checkout.mock.calls[1]![0].operationId).toBe(payload.operationId)
    expect(localStorage.length).toBe(1)
    expect(JSON.parse(localStorage.getItem('nerlev-store-cart-v1')!)).toEqual([
      { sku: product.sku, quantity: 3 },
    ])
    expect(localStorage.getItem('nerlev-store-cart-v1')).not.toContain('adult@example.com')
    expect(localStorage.getItem('nerlev-store-cart-v1')).not.toContain('9000-001')
  })
})
