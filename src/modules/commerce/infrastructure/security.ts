import { createHmac, randomBytes } from 'node:crypto'
import type { CommerceSecurity } from '../application/ports'

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function base32(bytes: Uint8Array): string {
  let bits = 0,
    value = 0,
    output = ''
  for (const byte of bytes) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      output += ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  return output
}
export function normalizePickupCode(code: string): string {
  return code.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
}
export function createCommerceSecurity(
  accessSecret: string,
  pickupSecret: string,
): CommerceSecurity {
  if (accessSecret.length < 32 || pickupSecret.length < 32)
    throw new Error('Commerce secrets must be configured')
  const digest = (secret: string, value: string) =>
    createHmac('sha256', secret).update(value).digest('hex')
  return {
    newToken: () => randomBytes(32).toString('base64url'),
    hashAccess: (token) => digest(accessSecret, 'order-access:' + token),
    pickupCode(orderId, version) {
      const code = base32(
        createHmac('sha256', pickupSecret)
          .update(`pickup:v${version}:${orderId}`)
          .digest()
          .subarray(0, 10),
      )
      return code.match(/.{1,4}/g)!.join('-')
    },
    hashPickup: (code) => digest(pickupSecret, 'pickup-code:' + normalizePickupCode(code)),
  }
}
