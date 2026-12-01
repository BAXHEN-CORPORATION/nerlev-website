import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
const send = vi.hoisted(() => vi.fn())
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))
import {
  isReadyNoticeCurrent,
  processCommerceJobs,
} from '../../src/modules/commerce/infrastructure/jobs'
import type { CommerceServices } from '../../src/modules/commerce/application/ports'
import type { OutboxMessage, StoredOrder } from '../../src/modules/commerce/domain/types'

const notice: OutboxMessage = {
  id: 'outbox-local',
  kind: 'order_ready',
  email: 'buyer@example.com',
  locale: 'pt',
  attempts: 1,
  payload: { orderId: 'order-local', pickupCode: 'CURRENT-CODE', point: { key: 'point-current' } },
}
function fixture() {
  const order = {
    id: 'order-local',
    pickupPointKey: 'point-current',
    pickupCodeVersion: 2,
    paymentStatus: 'paid',
    fulfillmentStatus: 'ready',
  } as StoredOrder
  const services = {
    gateway: null,
    directory: { getPickupPoint: vi.fn().mockResolvedValue({ status: 'active' }) },
    security: { pickupCode: vi.fn().mockReturnValue('CURRENT-CODE') },
    repository: {
      findOrderById: vi.fn().mockResolvedValue(order),
      claimNotifications: vi.fn().mockResolvedValue([notice]),
      cancelNotification: vi.fn(),
      finishNotification: vi.fn(),
    },
  } as unknown as CommerceServices
  return { order, services }
}
afterEach(() => {
  vi.unstubAllEnvs()
  send.mockReset()
})
describe('ready notifications follow current order and pickup state', () => {
  it.each(['refund_pending', 'refunded', 'exception'] as const)(
    'does not send a ready notice after financial state %s',
    async (status) => {
      const { order, services } = fixture()
      order.paymentStatus = status
      expect(await isReadyNoticeCurrent(services, notice)).toBe(false)
    },
  )
  it('rejects the queued notice after the pickup point or code version changes', async () => {
    const { order, services } = fixture()
    order.pickupPointKey = 'point-new'
    expect(await isReadyNoticeCurrent(services, notice)).toBe(false)
    order.pickupPointKey = 'point-current'
    vi.mocked(services.security.pickupCode).mockReturnValue('NEW-CODE')
    expect(await isReadyNoticeCurrent(services, notice)).toBe(false)
  })
  it('retries a suspended or unavailable directory instead of notifying the buyer', async () => {
    const { services } = fixture()
    vi.mocked(services.directory.getPickupPoint).mockResolvedValue(null)
    await expect(isReadyNoticeCurrent(services, notice)).rejects.toThrow('pickup_unavailable')
  })
  it('cancels an obsolete notice explicitly without recording a sent email', async () => {
    const { order, services } = fixture()
    order.fulfillmentStatus = 'delivered'
    vi.stubEnv('EMAIL_FROM', 'NerLev <sales@example.com>')
    vi.stubEnv('RESEND_API_KEY', 're_local_test_only')
    const result = await processCommerceJobs(services)
    expect(services.repository.cancelNotification).toHaveBeenCalledWith(notice.id)
    expect(send).not.toHaveBeenCalled()
    expect(services.repository.finishNotification).not.toHaveBeenCalled()
    expect(result).toMatchObject({ emailsCancelled: 1, emailsSent: 0 })
  })
  it('sends a current ready notice through the mocked provider and confirms persistence', async () => {
    const { services } = fixture()
    vi.stubEnv('EMAIL_FROM', 'NerLev <sales@example.com>')
    vi.stubEnv('RESEND_API_KEY', 're_local_test_only')
    send.mockResolvedValue({ data: { id: 'email-local' }, error: null })
    const result = await processCommerceJobs(services)
    expect(send).toHaveBeenCalledOnce()
    expect(services.repository.finishNotification).toHaveBeenCalledWith(notice.id)
    expect(result).toMatchObject({ emailsCancelled: 0, emailsSent: 1 })
  })
})
