// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const { receiveEvent, verifyEvent, createServices, processJobs } = vi.hoisted(() => ({
  receiveEvent: vi.fn(),
  verifyEvent: vi.fn(),
  createServices: vi.fn(),
  processJobs: vi.fn(),
}))
vi.mock('../../src/modules/store/infrastructure/services', () => ({
  createStoreServices: createServices,
}))
vi.mock('../../src/modules/store/infrastructure/jobs', () => ({ processStoreJobs: processJobs }))
import { POST as webhook } from '../../src/app/api/store/stripe/webhook/route'
import { POST as maintenance } from '../../src/app/api/store/maintenance/route'

beforeEach(() => {
  createServices.mockReturnValue({ gateway: { verifyEvent }, repository: { receiveEvent } })
  verifyEvent.mockReturnValue({ id: 'evt_unit', metadata: { product: 'nerlev_store' } })
  receiveEvent.mockResolvedValue(true)
  processJobs.mockResolvedValue({ eventsApplied: 1 })
})
afterEach(() => {
  vi.resetAllMocks()
  vi.unstubAllEnvs()
})
describe('isolated store HTTP boundaries with no provider calls', () => {
  it('rejects missing signature before constructing services', async () => {
    const response = await webhook(
      new Request('https://unit.example.test/api/store/stripe/webhook', {
        method: 'POST',
        body: '{}',
      }),
    )
    expect(response.status).toBe(400)
    expect(createServices).not.toHaveBeenCalled()
  })
  it('passes the untouched raw body and acknowledges only durable inbox persistence', async () => {
    const body = '{  "unchanged": "é" }'
    const request = () =>
      new Request('https://unit.example.test/api/store/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'unit-signature' },
        body,
      })
    expect((await webhook(request())).status).toBe(200)
    expect(verifyEvent).toHaveBeenCalledWith(body, 'unit-signature')
    receiveEvent.mockRejectedValueOnce(new Error('database offline'))
    const failed = await webhook(request())
    expect(failed.status).toBe(503)
    expect(await failed.text()).not.toContain('database offline')
  })
  it('rejects a bad signature without writing the inbox', async () => {
    verifyEvent.mockImplementation(() => {
      throw new Error('bad signature')
    })
    const response = await webhook(
      new Request('https://unit.example.test/api/store/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'bad' },
        body: '{}',
      }),
    )
    expect(response.status).toBe(400)
    expect(receiveEvent).not.toHaveBeenCalled()
  })
  it('bounds actual bytes even without Content-Length and never verifies oversized payloads', async () => {
    const response = await webhook(
      new Request('https://unit.example.test/api/store/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'unit' },
        body: 'x'.repeat(1048577),
      }),
    )
    expect(response.status).toBe(413)
    expect(verifyEvent).not.toHaveBeenCalled()
  })
  it('requires an independent bearer authorization to process maintenance', async () => {
    vi.stubEnv('NERLEV_MAINTENANCE_SECRET', 'unit-maintenance-secret-over-32-characters')
    const request = (authorization?: string) =>
      new Request('https://unit.example.test/api/store/maintenance', {
        method: 'POST',
        headers: authorization ? { authorization } : {},
      })
    expect((await maintenance(request())).status).toBe(401)
    expect(processJobs).not.toHaveBeenCalled()
    expect(
      (await maintenance(request('Bearer unit-maintenance-secret-over-32-characters'))).status,
    ).toBe(200)
    expect(processJobs).toHaveBeenCalledTimes(1)
  })
})
