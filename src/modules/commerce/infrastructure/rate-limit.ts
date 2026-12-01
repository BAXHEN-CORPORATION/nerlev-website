import 'server-only'
import { createHmac } from 'node:crypto'
import { createServiceRoleSupabaseClient } from '@/shared/infrastructure/supabase/client'
import { getClientIp } from '@/shared/rate-limit/get-client-ip'
import { CommerceError } from '../domain/rules'

export async function assertCommerceRateLimit(
  action: string,
  limit: number,
  windowSeconds: number,
  privateKey?: string,
): Promise<void> {
  const secret = process.env.ORDER_ACCESS_SECRET
  if (!secret || secret.length < 32) throw new CommerceError('unavailable')
  const source = privateKey ?? (await getClientIp())
  const key = createHmac('sha256', secret)
    .update(action + ':' + source)
    .digest('hex')
  const { data, error } = await createServiceRoleSupabaseClient().rpc('rate_limit_hit', {
    p_key: 'commerce:' + key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  })
  if (error || typeof data !== 'boolean') throw new CommerceError('unavailable')
  if (!data) throw new CommerceError('rate_limited')
}
