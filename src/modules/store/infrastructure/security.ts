import { createHmac, randomBytes } from 'node:crypto'
import type { StoreSecurity } from '../application/ports'

/** Stable JSON ordering, including nested address fields. Arrays preserve business order. */
export function canonicalStoreJson(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonicalStoreJson).join(',') + ']'
  if (value && typeof value === 'object')
    return (
      '{' +
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .sort(([a], [b]) => a.localeCompare(b, 'en'))
        .map(([key, item]) => JSON.stringify(key) + ':' + canonicalStoreJson(item))
        .join(',') +
      '}'
    )
  return JSON.stringify(value) ?? 'null'
}
export function createStoreSecurity(secret: string): StoreSecurity {
  if (secret.length < 32) throw new Error('Store security unavailable')
  const hmac = (purpose: string, value: string) =>
    createHmac('sha256', secret).update(`store:v2:${purpose}:${value}`).digest('base64url')
  return {
    newToken: () => randomBytes(32).toString('base64url'),
    orderToken: (operationId) => hmac('order-access-token', operationId),
    newsletterToken: (source, purpose) => hmac('newsletter-' + purpose, source),
    hashAccess: (token) =>
      createHmac('sha256', secret).update(`store:v2:order-access-hash:${token}`).digest('hex'),
    fingerprint: (value) => hmac('fingerprint', canonicalStoreJson(value)),
  }
}
