import { describe, expect, it } from 'vitest'
import type { CaptureResult } from 'posthog-js'
import { sanitizePublicPageview } from '@/modules/analytics/domain/public-event'

const event = (
  url = 'https://nerlev.com/pt/livros/he-took-my-place-davi?token=private',
): CaptureResult => ({
  uuid: 'test-event',
  event: '$pageview',
  properties: {
    token: 'public-project-key',
    distinct_id: '019abcde-1234-7000-8000-001122334455',
    $current_url: url,
    $referrer: 'https://nerlev.com/pt/pedido/private',
    $session_entry_url: 'https://nerlev.com/?email=private',
    email: 'private@example.invalid',
    $set: { private: true },
  },
  $set: { email: 'private@example.invalid' },
  $set_once: { $initial_current_url: 'https://nerlev.com/?private=true' },
})
describe('outgoing analytics allowlist', () => {
  it('removes automatic URL, campaign and person data at the final SDK boundary', () => {
    const result = sanitizePublicPageview(event())!
    expect(result.properties.$current_url).toBe(
      'https://nerlev.com/pt/livros/he-took-my-place-davi',
    )
    expect(result.properties.distinct_id).toBeDefined()
    expect(JSON.stringify(result)).not.toContain('private')
    expect(result.$set).toBeUndefined()
    expect(result.$set_once).toBeUndefined()
  })
  it.each(['/pt/pedido/private', '/fr/gestao/pedidos', '/admin', '/pt/unknown-secret'])(
    'drops private or unknown paths %s',
    (path) => {
      expect(sanitizePublicPageview(event('https://nerlev.com' + path))).toBeNull()
    },
  )
  it('drops non-pageview events and identifiable distinct IDs', () => {
    expect(sanitizePublicPageview({ ...event(), event: '$identify' })).toBeNull()
    const input = event()
    input.properties.distinct_id = 'private@example.invalid'
    expect(sanitizePublicPageview(input)).toBeNull()
  })
})
