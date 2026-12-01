import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
vi.mock('@/modules/commerce/infrastructure/services', () => ({
  createCommerceServices: vi.fn(() => ({ test: true })),
}))
vi.mock('@/modules/commerce/infrastructure/jobs', () => ({
  processCommerceJobs: vi.fn(async () => ({ eventsApplied: 1 })),
}))
import { POST } from '@/app/api/commerce/maintenance/route'
import { createCommerceServices } from '@/modules/commerce/infrastructure/services'
import { processCommerceJobs } from '@/modules/commerce/infrastructure/jobs'

const secret = 'test-only-maintenance-secret-at-least-32-characters'
const request = (authorization = '') =>
  new Request('https://nerlev.invalid/api/commerce/maintenance', {
    method: 'POST',
    headers: { authorization },
  })
describe('scheduled maintenance authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('NERLEV_MAINTENANCE_SECRET', secret)
  })
  afterEach(() => vi.unstubAllEnvs())
  it('does not initialize persistence without a configured secret', async () => {
    vi.stubEnv('NERLEV_MAINTENANCE_SECRET', '')
    expect((await POST(request())).status).toBe(503)
    expect(createCommerceServices).not.toHaveBeenCalled()
  })
  it('rejects absent or incorrect authentication before touching data', async () => {
    for (const value of ['', `Bearer ${'x'.repeat(secret.length)}`])
      expect((await POST(request(value))).status).toBe(401)
    expect(createCommerceServices).not.toHaveBeenCalled()
    expect(processCommerceJobs).not.toHaveBeenCalled()
  })
  it('runs a bounded batch only after authentication and forbids caching', async () => {
    const response = await POST(request(`Bearer ${secret}`))
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(processCommerceJobs).toHaveBeenCalledWith({ test: true }, 3)
  })
  it('returns a retryable generic failure without leaking provider details', async () => {
    vi.mocked(processCommerceJobs).mockRejectedValueOnce(new Error('private connection details'))
    const response = await POST(request(`Bearer ${secret}`))
    expect(response.status).toBe(503)
    expect(await response.text()).not.toContain('private')
  })
})
