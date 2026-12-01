import 'server-only'

export function isCheckoutConfigured(): boolean {
  const env = process.env
  if (
    env.NERLEV_CHECKOUT_ENABLED !== 'true' ||
    !env.STRIPE_SECRET_KEY ||
    !env.STRIPE_WEBHOOK_SECRET ||
    !env.NEXT_PUBLIC_SUPABASE_URL ||
    !env.SUPABASE_SERVICE_ROLE_KEY ||
    (env.ORDER_ACCESS_SECRET?.length ?? 0) < 32 ||
    (env.PICKUP_CODE_SECRET?.length ?? 0) < 32
  )
    return false
  if (env.STRIPE_SECRET_KEY.startsWith('sk_live_'))
    return (
      env.NERLEV_LIVE_PAYMENTS_ENABLED === 'true' &&
      (env.NEXT_PUBLIC_SITE_URL ?? '').startsWith('https://')
    )
  return env.STRIPE_SECRET_KEY.startsWith('sk_test_')
}
