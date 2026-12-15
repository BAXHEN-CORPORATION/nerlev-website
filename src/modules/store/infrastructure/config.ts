import 'server-only'

/** Independent from the old Christmas checkout; absent settings keep both gates closed. */
export function isStoreCheckoutConfigured(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  if (
    env.NERLEV_STORE_CHECKOUT_ENABLED !== 'true' ||
    !env.STORE_STRIPE_WEBHOOK_SECRET ||
    !env.NEXT_PUBLIC_SUPABASE_URL ||
    !env.SUPABASE_SERVICE_ROLE_KEY ||
    (env.ORDER_ACCESS_SECRET?.length ?? 0) < 32
  )
    return false
  const secret = env.STRIPE_SECRET_KEY ?? ''
  let origin: URL
  try {
    origin = new URL(env.NEXT_PUBLIC_SITE_URL ?? '')
  } catch {
    return false
  }
  if (origin.username || origin.password || origin.search || origin.hash || origin.pathname !== '/')
    return false
  if (secret.startsWith('sk_live_'))
    return (
      env.NERLEV_STORE_LIVE_PAYMENTS_ENABLED === 'true' &&
      origin.protocol === 'https:' &&
      !['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
    )
  return (
    secret.startsWith('sk_test_') &&
    (origin.protocol === 'https:' ||
      (origin.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)))
  )
}
