import 'server-only'

/** Classifies account keys only; Stripe still authenticates the key and its permissions. */
export function stripeKeyMode(key: string | undefined): 'live' | 'test' | null {
  const match = /^(?:sk|rk)_(live|test)_[A-Za-z0-9_]+$/.exec(key ?? '')
  if (!match || match[0] !== key) return null
  return match[1] === 'live' ? 'live' : 'test'
}
