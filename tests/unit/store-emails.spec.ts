import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
const { sendEmail } = vi.hoisted(() => ({ sendEmail: vi.fn() }))
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendEmail }
  },
}))
import {
  canSendStoreNotification,
  processStoreJobs,
  renderStoreEmail,
} from '../../src/modules/store/infrastructure/jobs'
import type { StoreNotification, StoreOrder } from '../../src/modules/store/domain/types'
import type { StoreServices } from '../../src/modules/store/application/ports'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

const message: StoreNotification = {
  id: 'email-unit',
  kind: 'payment_updated',
  email: 'fictional@example.test',
  locale: 'pt',
  orderId: 'order-unit',
  payload: { reference: 'UNIT-ONLY' },
  attempts: 1,
}

describe('transactional payment update email', () => {
  it.each([
    ['unpaid', 'ainda não foi confirmado'],
    ['pending', 'pagamento está pendente'],
    ['paid', 'pagamento está confirmado'],
    ['refund_pending', 'reembolso está pendente'],
    ['partially_refunded', 'parcialmente reembolsado'],
    ['refunded', 'reembolsado na totalidade'],
    ['exception', 'precisa de revisão'],
  ])('explains persisted %s without inventing a financial outcome', (paymentStatus, expected) => {
    const email = renderStoreEmail({
      ...message,
      payload: { ...message.payload, paymentStatus },
    })
    expect(email.text).toContain(expected)
    expect(email.text).toContain('UNIT-ONLY')
    if (paymentStatus !== 'paid') expect(email.text).not.toContain('pagamento está confirmado')
  })
  it.each([
    ['pt', 'reembolsado na totalidade'],
    ['en', 'refunded in full'],
    ['es', 'reembolsado en su totalidad'],
    ['fr', 'intégralement remboursé'],
  ] as const)('localizes a refund for %s recipients', (locale, expected) => {
    expect(
      renderStoreEmail({ ...message, locale, payload: { paymentStatus: 'refunded' } }).text,
    ).toContain(expected)
  })
  it.each(['unknown_status_do_not_echo', '__proto__', null])(
    'does not echo an unrecognized status %j',
    (paymentStatus) => {
      const email = renderStoreEmail({ ...message, payload: { paymentStatus } })
      expect(email.text).not.toContain('unknown_status_do_not_echo')
      expect(email.text).not.toContain('__proto__')
      expect(email.text).not.toContain('reembolsado na totalidade')
      expect(email.text).toContain('Pagamento atualizado')
    },
  )
})

describe('persisted order summary in transactional email', () => {
  const order = {
    id: 'order-unit',
    reference: 'UNIT-ONLY',
    address: {
      recipientName: 'Fictional Adult',
      line1: 'Fictional street 1',
      postalCode: '1000-001',
      city: 'Fictional town',
      country: 'PT',
      phone: '+000000000',
    },
    quote: {
      booksSubtotalMinor: 1000,
      shippingTotalMinor: 516,
      totalMinor: 1516,
      lines: [{ sku: 'B01-pt', title: 'Snapshot book title', editionLanguage: 'pt', quantity: 1 }],
    },
    shipments: [
      {
        id: 'shipment-unit',
        allocations: [{ sku: 'B01-pt', quantity: 1 }],
        saleKind: 'stock',
        dispatchBusinessDays: 5,
        shippedAt: '2026-12-15T10:00:00Z',
        postageMinor: 99999,
        packagingMinor: 88888,
        marginMinor: 77777,
      },
    ],
  } as unknown as StoreOrder
  it('includes buyer totals, physical edition and destination without internal costs or phone', () => {
    const email = renderStoreEmail({ ...message, kind: 'order_confirmed' }, order)
    for (const text of [
      'Snapshot book title',
      'PT',
      'Quantidade: 1',
      '10,00',
      '5,16',
      '15,16',
      'Fictional Adult',
      '1000-001 Fictional town',
      '5 dias úteis',
    ])
      expect(email.text).toContain(text)
    for (const text of ['99999', '88888', '77777', '+000000000', 'Fatura', 'termsVersion'])
      expect(email.text).not.toContain(text)
  })
  it('identifies the dispatched parcel and date without repeating a future dispatch promise', () => {
    const email = renderStoreEmail(
      {
        ...message,
        kind: 'shipment_sent',
        payload: { reference: 'UNIT-ONLY', shipmentId: 'shipment-unit' },
      },
      order,
    )
    expect(email.text).toContain('Remessa: 1/1')
    expect(email.text).toContain('Expedido em:')
    expect(email.text).not.toContain('Expedição em até')
  })
  it.each(['pt', 'en', 'es', 'fr'] as const)(
    'formats EUR order totals for %s recipients',
    (locale) => {
      const email = renderStoreEmail({ ...message, locale, kind: 'order_confirmed' }, order)
      expect(email.text).toContain(
        new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(15.16),
      )
      expect(email.text).toContain('Snapshot book title · PT')
    },
  )
})

describe('recipient boundaries for order personal data and documents', () => {
  it.each(['recipient', 'locale'] as const)(
    'cancels a stale %s before any provider send',
    async (mismatch) => {
      vi.stubEnv('RESEND_API_KEY', 're_unit_only_not_real')
      vi.stubEnv('EMAIL_FROM', 'NerLev <store@example.test>')
      const notification = {
        ...message,
        kind: 'order_confirmed' as const,
        locale: mismatch === 'locale' ? ('fr' as const) : ('pt' as const),
      }
      const order = {
        id: message.orderId,
        email: mismatch === 'recipient' ? 'different@example.test' : message.email,
        locale: 'pt',
        paymentStatus: 'paid',
        fulfillmentStatus: 'preparing',
      }
      const repository = {
        claimNotifications: vi.fn(async () => [notification]),
        findOrder: vi.fn(async () => order),
        notificationCurrent: vi.fn(async () => true),
        cancelNotification: vi.fn(async () => {}),
        finishNotification: vi.fn(async () => {}),
      }
      const services = { repository, gateway: null } as unknown as StoreServices
      expect(await processStoreJobs(services)).toMatchObject({
        emailsSent: 0,
        emailFailures: 0,
        emailsCancelled: 1,
      })
      expect(repository.cancelNotification).toHaveBeenCalledWith(message.id)
      expect(repository.finishNotification).not.toHaveBeenCalled()
      expect(sendEmail).not.toHaveBeenCalled()
    },
  )
  it('accepts normalized matching email without changing the order locale', async () => {
    const repository = { notificationCurrent: vi.fn(async () => true) }
    const order = {
      id: message.orderId,
      email: '  FICTIONAL@EXAMPLE.TEST ',
      locale: 'pt',
      paymentStatus: 'paid',
      fulfillmentStatus: 'preparing',
    } as StoreOrder
    expect(
      await canSendStoreNotification(
        { repository } as unknown as StoreServices,
        { ...message, kind: 'order_confirmed' },
        order,
      ),
    ).toBe(true)
  })
})
