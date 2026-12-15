// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
const { sendEmail } = vi.hoisted(() => ({ sendEmail: vi.fn() }))
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendEmail }
  },
}))
import Stripe from 'stripe'
import type { StoreRepository, StoreServices } from '../../src/modules/store/application/ports'
import type {
  AudienceInput,
  StoreAttempt,
  StoreCheckoutInput,
  StoreNotification,
  StoreOrder,
  StorePayment,
  StorePolicy,
} from '../../src/modules/store/domain/types'
import { initialB01Product, initialStorePolicy } from '../../src/modules/store/domain/defaults'
import { buildStoreQuote } from '../../src/modules/store/domain/shipping'
import { createStoreSecurity } from '../../src/modules/store/infrastructure/security'
import { isStoreCheckoutConfigured } from '../../src/modules/store/infrastructure/config'
import { createStoreStripeGateway } from '../../src/modules/store/infrastructure/stripe'
import {
  canSendStoreNotification,
  processStoreJobs,
  renderStoreEmail,
} from '../../src/modules/store/infrastructure/jobs'
import {
  confirmStoreNewsletter,
  getStoreOrder,
  quoteStoreCart,
  recoverStoreOrder,
  registerStoreAudience,
  resumeStoreCheckout,
  startStoreCheckout,
  syncStorePayment,
  unsubscribeStoreNewsletter,
  validatedAmazonUrl,
} from '../../src/modules/store/application/use-cases'
import {
  StoreError,
  storeAudienceSchema,
  storeCheckoutSchema,
  storeQuoteSchema,
} from '../../src/modules/store/application/schemas'

const now = new Date('2026-12-15T12:00:00Z')
const operationId = '123e4567-e89b-42d3-a456-426614174000'
const address = {
  recipientName: 'Test Reader',
  line1: 'Test street 1',
  postalCode: '1000-001',
  city: 'Lisboa',
  country: 'PT' as const,
}
function fixture() {
  const policy: StorePolicy = {
    ...structuredClone(initialStorePolicy),
    publicationStatus: 'published',
    checkoutEnabled: true,
    legalReady: true,
    acceptsAudience: true,
    termsVersion: 'terms-unit-v1',
    privacyVersion: 'privacy-unit-v1',
    senderAddress: address,
    shipping: {
      ...initialStorePolicy.shipping,
      confirmed: true,
      packagingWeightGrams: 50,
      maxBooksPerParcel: 3,
    },
  }
  const products = [
    { ...initialB01Product, weightGrams: 300, inventoryConfirmed: true, availableQuantity: 20 },
  ]
  const quote = buildStoreQuote(
    products,
    policy,
    { lines: [{ sku: 'B01-pt', quantity: 1 }], country: 'PT', locale: 'pt' },
    now,
    { id: '123e4567-e89b-42d3-a456-426614174001' },
  )
  const order: StoreOrder = {
    id: 'order-unit',
    reference: 'UNIT-PRIVATE',
    name: 'Test Reader',
    email: 'reader@example.test',
    address,
    locale: 'pt',
    quote,
    paymentStatus: 'unpaid',
    fulfillmentStatus: 'awaiting_payment',
    livemode: false,
    refundedMinor: 0,
    createdAt: now.toISOString(),
    shipments: quote.shipments.map((s, index) => ({
      ...s,
      id: 'shipment-' + index,
      status: 'awaiting_payment',
      trackingCode: null,
      trackingUrl: null,
      actualPostageMinor: null,
      actualPackagingMinor: null,
      shippedAt: null,
      deliveredAt: null,
    })),
  }
  const attempt: StoreAttempt = {
    id: 'attempt-unit',
    orderId: order.id,
    operationId,
    expiresAtEpoch: Math.floor(now.getTime() / 1000) + 3600,
    status: 'creation_pending',
    checkoutSessionId: null,
    checkoutUrl: null,
    livemode: false,
    returnUrl: 'https://store.example.test/pt/loja/pagamento?session_id={CHECKOUT_SESSION_ID}',
    cancelUrl: 'https://store.example.test/pt/loja/carrinho',
  }
  const repository = {
    getPolicy: vi.fn(async () => policy),
    listProducts: vi.fn(async () => products),
    createQuote: vi.fn<StoreRepository['createQuote']>(async (_input, value) => value),
    prepareCheckout: vi.fn<StoreRepository['prepareCheckout']>(async () => ({ order, attempt })),
    attachCheckout: vi.fn(async () => {}),
    findOrder: vi.fn(async () => order),
    findOrderByAccessHash: vi.fn(async () => order),
    recoverAccess: vi.fn(async () => {}),
    applyPayment: vi.fn(async () => {}),
    claimEvents: vi.fn(async () => []),
    finishEvent: vi.fn(async () => {}),
    pendingAttempts: vi.fn(async () => []),
    finishAttemptCheck: vi.fn(async () => {}),
    claimNotifications: vi.fn(async () => []),
    finishNotification: vi.fn(async () => {}),
    cancelNotification: vi.fn(async () => {}),
    notificationCurrent: vi.fn(async () => true),
    registerAudience: vi.fn<StoreRepository['registerAudience']>(async (_input, reference) => ({
      reference,
    })),
    confirmNewsletter: vi.fn(async () => true),
    unsubscribeNewsletter: vi.fn(async () => {}),
    listAmazonDestinations: vi.fn(async () => [
      {
        id: 'amazon-unit',
        sku: 'B01-en',
        country: 'US',
        url: 'https://www.amazon.com/dp/UNITTEST',
        editionTitle: 'Unit edition',
        verified: true,
      },
    ]),
  }
  const services: StoreServices = {
    repository: repository as unknown as StoreRepository,
    security: createStoreSecurity('unit-only-access-secret-never-real-123456'),
    siteUrl: 'https://store.example.test',
    paymentsEnabled: true,
    livePaymentsEnabled: false,
    now: () => now,
    gateway: {
      livemode: false,
      createCheckout: vi.fn(async () => ({
        id: 'cs_test_unit',
        url: 'https://checkout.stripe.com/unit',
      })),
      getCheckout: vi.fn(),
      verifyEvent: vi.fn(),
      resolveEvent: vi.fn(async () => null),
    },
  }
  const input: StoreCheckoutInput = {
    quoteId: quote.id,
    name: order.name,
    email: order.email,
    address,
    locale: 'pt',
    acceptedTermsVersion: policy.termsVersion!,
    marketingConsent: false,
    operationId,
  }
  const payment: StorePayment = {
    sessionId: 'cs_test_unit',
    paymentIntentId: 'pi_unit',
    orderId: order.id,
    attemptId: attempt.id,
    product: 'nerlev_store',
    amountMinor: quote.totalMinor,
    currency: 'EUR',
    livemode: false,
    state: 'paid',
    refundedMinor: 0,
    refundPending: false,
    disputeResolved: false,
  }
  return { services, repository, policy, quote, order, attempt, input, payment }
}
beforeEach(() => {
  vi.stubEnv('RESEND_API_KEY', '')
  vi.stubEnv('EMAIL_FROM', '')
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  sendEmail.mockReset()
})

describe('Store boundaries and private capabilities', () => {
  it('rejects duplicate lines, foreign postal checkout and client price injection', () => {
    expect(
      storeQuoteSchema.safeParse({
        lines: [
          { sku: 'B01-pt', quantity: 1 },
          { sku: 'B01-pt', quantity: 2 },
        ],
        country: 'PT',
        locale: 'pt',
      }).success,
    ).toBe(false)
    const { input } = fixture()
    expect(
      storeCheckoutSchema.safeParse({ ...input, address: { ...address, country: 'BR' } }).success,
    ).toBe(false)
    expect(storeCheckoutSchema.safeParse({ ...input, totalMinor: 1 }).success).toBe(false)
  })
  it('only accepts age bands; child names are not part of the audience contract', () => {
    const input = {
      kind: 'newsletter',
      name: 'Unit reader',
      email: 'reader@example.test',
      locale: 'pt',
      marketingConsent: true,
      operationId,
      childrenAgeBands: ['3-5'],
    }
    expect(storeAudienceSchema.safeParse(input).success).toBe(true)
    expect(
      storeAudienceSchema.safeParse({ ...input, childrenNames: ['Must not collect'] }).success,
    ).toBe(false)
    expect(storeAudienceSchema.safeParse({ ...input, marketingConsent: false }).success).toBe(false)
  })
  it('HMAC fingerprint ignores key ordering and keeps all capability purposes separate', () => {
    const s = fixture().services.security
    expect(s.fingerprint({ b: 2, a: { x: 1, y: 3 } })).toBe(
      s.fingerprint({ a: { y: 3, x: 1 }, b: 2 }),
    )
    expect(s.orderToken(operationId)).toBe(s.orderToken(operationId))
    expect(s.orderToken(operationId)).not.toBe(s.newsletterToken(operationId, 'confirm'))
    expect(s.newsletterToken(operationId, 'confirm')).not.toBe(
      s.newsletterToken(operationId, 'unsubscribe'),
    )
    expect(s.fingerprint({ email: 'private@example.test' })).not.toContain('private')
    expect(s.hashAccess(s.orderToken(operationId))).toMatch(/^[a-f0-9]{64}$/)
  })
  it('does not query private orders by reference or Stripe session id', async () => {
    const { services, repository } = fixture()
    expect(await getStoreOrder(services, 'UNIT-PRIVATE')).toBeNull()
    expect(await getStoreOrder(services, 'cs_test_unit')).toBeNull()
    expect(repository.findOrderByAccessHash).not.toHaveBeenCalled()
  })
  it('projects private order access without cost or provider mode fields', async () => {
    const { services, repository } = fixture()
    const token = services.security.orderToken(operationId)
    const result = await getStoreOrder(services, token)
    expect(repository.findOrderByAccessHash).toHaveBeenCalledWith(
      services.security.hashAccess(token),
    )
    expect(result?.reference).toBe('UNIT-PRIVATE')
    for (const field of [
      'postageMinor',
      'packagingMinor',
      'marginMinor',
      'actualPostageMinor',
      'actualPackagingMinor',
      'livemode',
    ])
      expect(JSON.stringify(result)).not.toContain('"' + field + '"')
  })
  it('recovery returns no order details or bearer token', async () => {
    const { services, repository } = fixture()
    expect(
      await recoverStoreOrder(services, {
        email: 'READER@example.test',
        reference: 'UNKNOWN',
        locale: 'pt',
      }),
    ).toBeUndefined()
    expect(repository.recoverAccess).toHaveBeenCalledWith(
      'reader@example.test',
      'UNKNOWN',
      expect.objectContaining({ siteUrl: services.siteUrl }),
    )
  })
})
describe('Store checkout gates and uncertain creation', () => {
  it.each(['payments', 'gateway', 'policy', 'legal', 'sender', 'shipping'] as const)(
    'blocks %s before persisting a checkout',
    async (gate) => {
      const { services, repository, policy, input } = fixture()
      if (gate === 'payments') services.paymentsEnabled = false
      if (gate === 'gateway') services.gateway = null
      if (gate === 'policy') policy.checkoutEnabled = false
      if (gate === 'legal') policy.legalReady = false
      if (gate === 'sender') policy.senderAddress = null
      if (gate === 'shipping') policy.shipping.confirmed = false
      await expect(startStoreCheckout(services, input)).rejects.toMatchObject({
        code: 'unavailable',
      })
      expect(repository.prepareCheckout).not.toHaveBeenCalled()
    },
  )
  it('cannot open live payments with the store live gate off', async () => {
    const { services, input, repository } = fixture()
    services.gateway = { ...services.gateway!, livemode: true }
    await expect(startStoreCheckout(services, input)).rejects.toThrow(StoreError)
    expect(repository.prepareCheckout).not.toHaveBeenCalled()
  })
  it('does not permit old terms or a honeypot request to reach persistence', async () => {
    const { services, input, repository } = fixture()
    await expect(
      startStoreCheckout(services, { ...input, acceptedTermsVersion: 'old' }),
    ).rejects.toMatchObject({ code: 'terms_changed' })
    await expect(
      startStoreCheckout(services, { ...input, website: 'bot.example' }),
    ).rejects.toMatchObject({ code: 'invalid_input' })
    expect(repository.prepareCheckout).not.toHaveBeenCalled()
  })
  it('persistence outage never becomes a checkout success', async () => {
    const { services, repository, input } = fixture()
    repository.prepareCheckout.mockRejectedValue(new Error('unit database unavailable'))
    await expect(startStoreCheckout(services, input)).rejects.toThrow()
    expect(services.gateway!.createCheckout).not.toHaveBeenCalled()
  })
  it('reuses the persisted attempt, expiration and stable token after attachment failure', async () => {
    const { services, repository, input, attempt } = fixture()
    const originalExpiry = attempt.expiresAtEpoch
    repository.attachCheckout.mockRejectedValueOnce(new Error('unit response lost'))
    await expect(startStoreCheckout(services, input)).rejects.toThrow()
    services.now = () => new Date(now.getTime() + 300000)
    const retry = await startStoreCheckout(services, input)
    expect(retry.accessToken).toBe(services.security.orderToken(operationId))
    expect(retry.attempt.expiresAtEpoch).toBe(originalExpiry)
    expect(services.gateway!.createCheckout).toHaveBeenCalledTimes(2)
    expect(repository.prepareCheckout.mock.calls[0]?.[4]).toBe(
      repository.prepareCheckout.mock.calls[1]?.[4],
    )
  })
  it('does not create another session for an already attached attempt', async () => {
    const { services, input } = fixture()
    await startStoreCheckout(services, input)
    await startStoreCheckout(services, input)
    expect(services.gateway!.createCheckout).toHaveBeenCalledTimes(1)
  })
  it('uses a distinct stable newsletter operation when checkout opts in, avoiding the shared SQL ledger key', async () => {
    const { services, repository, input } = fixture()
    repository.registerAudience.mockImplementation(async (registration, reference) => {
      if (registration.operationId === input.operationId)
        throw new Error('Ledger operation kind conflict')
      return { reference }
    })
    await startStoreCheckout(services, { ...input, marketingConsent: true })
    await startStoreCheckout(services, { ...input, marketingConsent: true })
    const first = repository.registerAudience.mock.calls[0]?.[0]
    const retry = repository.registerAudience.mock.calls[1]?.[0]
    expect(first?.operationId).toBe(retry?.operationId)
    expect(first?.operationId).not.toBe(input.operationId)
    expect(first?.operationId).toMatch(
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    )
    expect(repository.prepareCheckout.mock.calls[0]?.[3]).toBe(
      Math.floor(now.getTime() / 1000) + 3600,
    )
  })
  it('worker retries creation without releasing inventory because time elapsed', async () => {
    const { services, repository, order, attempt } = fixture()
    repository.pendingAttempts.mockResolvedValue([{ order, attempt }] as never)
    const result = await processStoreJobs(services)
    expect(result.checkoutsRecovered).toBe(1)
    expect(repository.applyPayment).not.toHaveBeenCalled()
  })
  it('creation worker respects shutdown flags and still reconciles an existing session', async () => {
    const { services, repository, order, attempt, payment } = fixture()
    repository.pendingAttempts.mockResolvedValue([{ order, attempt }] as never)
    services.paymentsEnabled = false
    await processStoreJobs(services)
    expect(services.gateway!.createCheckout).not.toHaveBeenCalled()
    attempt.checkoutSessionId = payment.sessionId
    vi.mocked(services.gateway!.getCheckout).mockResolvedValue(payment)
    await processStoreJobs(services)
    expect(repository.applyPayment).toHaveBeenCalled()
  })
  it('persisted return origins survive config changes on a retry', async () => {
    const { services, order, attempt } = fixture()
    services.siteUrl = 'https://new.example.test'
    await resumeStoreCheckout(services, order, attempt)
    expect(services.gateway!.createCheckout).toHaveBeenCalledWith(
      order,
      attempt,
      attempt.returnUrl,
      attempt.cancelUrl,
    )
  })
  it('quotes once on the server and fails rather than simulating persistence', async () => {
    const { services, repository } = fixture()
    const input = {
      lines: [{ sku: 'B01-pt', quantity: 1 }],
      country: 'PT' as const,
      locale: 'pt' as const,
    }
    expect((await quoteStoreCart(services, input)).totalMinor).toBeGreaterThan(1000)
    repository.createQuote.mockRejectedValueOnce(new Error('offline'))
    await expect(quoteStoreCart(services, input)).rejects.toThrow('offline')
  })
  it.each(['product', 'amountMinor', 'currency', 'livemode'] as const)(
    'rejects inconsistent payment %s before SQL',
    async (field) => {
      const { services, repository, payment } = fixture()
      const bad = {
        ...payment,
        [field]: field === 'amountMinor' ? 1 : field === 'livemode' ? true : 'wrong',
      }
      await expect(syncStorePayment(services, bad)).rejects.toThrow()
      expect(repository.applyPayment).not.toHaveBeenCalled()
    },
  )
})
describe('Audience, consent and outbox', () => {
  const audience: AudienceInput = {
    kind: 'amazon',
    name: 'Unit reader',
    email: 'reader@example.test',
    country: 'US',
    sku: 'B01-en',
    locale: 'pt',
    marketingConsent: false,
    operationId,
  }
  it('only redirects after real persistence to a verified server-selected Amazon edition', async () => {
    const { services, repository } = fixture()
    expect(await registerStoreAudience(services, audience)).toMatchObject({
      redirectUrl: 'https://www.amazon.com/dp/UNITTEST',
    })
    expect(repository.registerAudience).toHaveBeenCalledWith(
      expect.objectContaining({ privacyVersion: 'privacy-unit-v1', newsletterToken: undefined }),
      expect.stringMatching(/^NL-/),
    )
    repository.registerAudience.mockRejectedValueOnce(new Error('offline'))
    await expect(registerStoreAudience(services, audience)).rejects.toThrow('offline')
    for (const url of [
      'https://amazon.com.evil.test/dp/x',
      'javascript:alert(1)',
      'https://user:pass@amazon.com/dp/x',
    ])
      expect(validatedAmazonUrl(url)).toBeNull()
  })
  it('requires a published privacy notice for audience capture', async () => {
    const { services, policy, repository } = fixture()
    policy.privacyVersion = null
    await expect(registerStoreAudience(services, audience)).rejects.toThrow()
    expect(repository.registerAudience).not.toHaveBeenCalled()
  })
  it('uses stable unsubscribe and distinct confirmation capabilities with explicit opt-in', async () => {
    const { services, repository } = fixture()
    await registerStoreAudience(services, { ...audience, marketingConsent: true })
    await registerStoreAudience(services, {
      ...audience,
      operationId: '123e4567-e89b-42d3-a456-426614174009',
      marketingConsent: true,
    })
    const first = repository.registerAudience.mock.calls[0]?.[0]
    const second = repository.registerAudience.mock.calls[1]?.[0]
    if (!first || !second) throw new Error('Expected registrations')
    expect(first.unsubscribeToken).toBe(second.unsubscribeToken)
    expect(first.newsletterToken).not.toBe(second.newsletterToken)
    expect(first.newsletterTokenHash).not.toBe(first.unsubscribeTokenHash)
    expect(first.consentTextSnapshot).toMatchObject({
      textVersion: first.consentTextVersion,
      purpose: 'amazon',
      notice: expect.stringContaining('Amazon'),
    })
    await confirmStoreNewsletter(services, first.newsletterToken!)
    await unsubscribeStoreNewsletter(services, first.unsubscribeToken!)
    expect(repository.confirmNewsletter).toHaveBeenCalledWith(first.newsletterTokenHash)
    expect(repository.unsubscribeNewsletter).toHaveBeenCalledWith(first.unsubscribeTokenHash)
  })
  it('never sends or claims email when the provider is absent', async () => {
    const { services, repository } = fixture()
    expect((await processStoreJobs(services)).emailsSent).toBe(0)
    expect(repository.claimNotifications).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
  })
  it('blocks stale paid-order/shipment notices after refund or cancellation', async () => {
    const { services, order } = fixture()
    const message: StoreNotification = {
      id: 'notification-unit',
      kind: 'order_confirmed',
      email: order.email,
      locale: 'pt',
      orderId: order.id,
      payload: {},
      attempts: 1,
    }
    order.paymentStatus = 'refunded'
    expect(await canSendStoreNotification(services, message)).toBe(false)
    expect(renderStoreEmail({ ...message, kind: 'newsletter_confirmation' }).text).not.toContain(
      'Pagamento confirmado',
    )
  })
  it('cancels opted-out newsletter immediately before the provider send', async () => {
    const { services, repository, order } = fixture()
    vi.stubEnv('RESEND_API_KEY', 're_unit_only_not_real')
    vi.stubEnv('EMAIL_FROM', 'NerLev <store@example.test>')
    const message: StoreNotification = {
      id: 'notification-unit',
      kind: 'newsletter',
      email: order.email,
      locale: 'pt',
      orderId: null,
      payload: { subject: 'Unit newsletter', message: 'Unit text' },
      attempts: 1,
    }
    repository.claimNotifications.mockResolvedValue([message] as never)
    repository.notificationCurrent.mockResolvedValue(false)
    expect((await processStoreJobs(services)).emailsCancelled).toBe(1)
    expect(repository.cancelNotification).toHaveBeenCalledWith(message.id)
    expect(sendEmail).not.toHaveBeenCalled()
  })
})
describe('Store Stripe SDK boundary without network', () => {
  const secret = 'whsec_store_unit_only_not_real'
  const stripe = new Stripe('sk_test_store_unit_only_not_real')
  const gateway = createStoreStripeGateway({
    secretKey: 'sk_test_store_unit_only_not_real',
    webhookSecret: secret,
  })
  it('verifies raw signatures, rejects legacy/live events, and minimizes stored data', async () => {
    const body = JSON.stringify({
      id: 'evt_unit',
      object: 'event',
      type: 'checkout.session.completed',
      livemode: false,
      data: {
        object: {
          id: 'cs_test_unit',
          metadata: {
            product: 'nerlev_store',
            order_id: 'order-unit',
            attempt_id: 'attempt-unit',
            private_note: 'not persisted',
          },
          customer_email: 'private@example.test',
        },
      },
    })
    const signature = stripe.webhooks.generateTestHeaderString({ payload: body, secret })
    const event = gateway.verifyEvent(body, signature)
    expect(event.metadata.product).toBe('nerlev_store')
    expect(JSON.stringify(event)).not.toContain('private')
    expect(() => gateway.verifyEvent(body + ' ', signature)).toThrow()
    const live = body.replace('"livemode":false', '"livemode":true')
    expect(() =>
      gateway.verifyEvent(
        live,
        stripe.webhooks.generateTestHeaderString({ payload: live, secret }),
      ),
    ).toThrow()
    expect(await gateway.resolveEvent({ ...event, metadata: { product: 'nerlev' } })).toBeNull()
  })
  it('creates only canonical cart lines plus shipping with the persisted expiration and key', async () => {
    const { order, attempt } = fixture()
    const create = vi
      .spyOn(Object.getPrototypeOf(stripe.checkout.sessions), 'create')
      .mockResolvedValue({
        id: 'cs_test_unit',
        url: 'https://checkout.stripe.com/unit',
        amount_total: order.quote.totalMinor,
        currency: 'eur',
        livemode: false,
        expires_at: attempt.expiresAtEpoch,
        metadata: { product: 'nerlev_store', order_id: order.id, attempt_id: attempt.id },
      })
    await gateway.createCheckout(order, attempt, attempt.returnUrl!, attempt.cancelUrl!)
    await gateway.createCheckout(order, attempt, attempt.returnUrl!, attempt.cancelUrl!)
    const [first, second] = create.mock.calls
    if (!first || !second) throw new Error('Expected SDK calls')
    expect(first).toEqual(second)
    expect(first[0]).toMatchObject({
      expires_at: attempt.expiresAtEpoch,
      allowed_payment_method_types: ['card'],
      metadata: { product: 'nerlev_store' },
    })
    expect(first[1]).toEqual({ idempotencyKey: 'nerlev:store:v2:checkout:attempt-unit' })
    expect(JSON.stringify(first[0])).not.toContain('postageMinor')
  })
  it('unblocks a won dispute using current Stripe state rather than the historical charge flag', async () => {
    const { order, attempt } = fixture()
    vi.spyOn(Object.getPrototypeOf(stripe.checkout.sessions), 'retrieve').mockResolvedValue({
      id: 'cs_test_unit',
      payment_status: 'paid',
      status: 'complete',
      payment_intent: 'pi_unit',
      amount_total: order.quote.totalMinor,
      currency: 'eur',
      livemode: false,
      metadata: { product: 'nerlev_store', order_id: order.id, attempt_id: attempt.id },
    })
    vi.spyOn(Object.getPrototypeOf(stripe.paymentIntents), 'retrieve').mockResolvedValue({
      id: 'pi_unit',
      status: 'succeeded',
      latest_charge: { id: 'ch_unit', amount_refunded: 0, disputed: true },
    })
    const disputes = vi.spyOn(Object.getPrototypeOf(stripe.disputes), 'list')
    disputes.mockReturnValueOnce({
      async *[Symbol.asyncIterator]() {
        yield { status: 'needs_response' }
      },
    })
    disputes.mockReturnValueOnce({
      async *[Symbol.asyncIterator]() {
        yield { status: 'won' }
      },
    })
    vi.spyOn(Object.getPrototypeOf(stripe.refunds), 'list').mockReturnValue({
      async *[Symbol.asyncIterator]() {},
    })
    expect((await gateway.getCheckout('cs_test_unit')).state).toBe('exception')
    expect(await gateway.getCheckout('cs_test_unit')).toMatchObject({
      state: 'paid',
      disputeResolved: true,
    })
  })
  it('does not expose a session with a different charged total', async () => {
    const { order, attempt } = fixture()
    vi.spyOn(Object.getPrototypeOf(stripe.checkout.sessions), 'create').mockResolvedValue({
      id: 'cs_test_unit',
      url: 'https://checkout.stripe.com/unit',
      amount_total: order.quote.totalMinor + 1,
      currency: 'eur',
      livemode: false,
      expires_at: attempt.expiresAtEpoch,
      metadata: { product: 'nerlev_store', order_id: order.id, attempt_id: attempt.id },
    })
    await expect(
      gateway.createCheckout(order, attempt, attempt.returnUrl!, attempt.cancelUrl!),
    ).rejects.toMatchObject({ code: 'unavailable' })
  })
})
describe('Store flags remain independent', () => {
  it('legacy flags cannot activate the new store', () => {
    const env = {
      NERLEV_CHECKOUT_ENABLED: 'true',
      NERLEV_LIVE_PAYMENTS_ENABLED: 'true',
      STRIPE_SECRET_KEY: 'sk_live_unit_only',
      STORE_STRIPE_WEBHOOK_SECRET: 'whsec_unit_only',
      NEXT_PUBLIC_SUPABASE_URL: 'https://unit.example.test',
      SUPABASE_SERVICE_ROLE_KEY: 'unit',
      ORDER_ACCESS_SECRET: 'unit-secret-only-length-over-32-characters',
      NEXT_PUBLIC_SITE_URL: 'https://store.example.test',
    }
    expect(isStoreCheckoutConfigured(env)).toBe(false)
    expect(isStoreCheckoutConfigured({ ...env, NERLEV_STORE_CHECKOUT_ENABLED: 'true' })).toBe(false)
    expect(
      isStoreCheckoutConfigured({
        ...env,
        NERLEV_STORE_CHECKOUT_ENABLED: 'true',
        NERLEV_STORE_LIVE_PAYMENTS_ENABLED: 'true',
      }),
    ).toBe(true)
    expect(
      isStoreCheckoutConfigured({
        ...env,
        NERLEV_STORE_CHECKOUT_ENABLED: 'true',
        STRIPE_SECRET_KEY: 'sk_test_unit_only',
      }),
    ).toBe(true)
  })
})
