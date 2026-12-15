export const CONSENT_COOKIE = 'nerlev_analytics_consent'
export const CONSENT_EVENT = 'nerlev:consent-changed'
export const CONSENT_OPEN_EVENT = 'nerlev:consent-open'
export type AnalyticsConsent = 'accepted' | 'declined' | null

export function isPrivateAnalyticsPath(pathname: string): boolean {
  return (
    /(^|\/)(admin|api|gestao|pedido|pagamento|reserva|resultado)(\/|$)/.test(pathname) ||
    /\/igreja\/entregas(?:\/|$)/.test(pathname) ||
    /\/loja\/(newsletter|carrinho)(?:\/|$)/.test(pathname)
  )
}

export function readAnalyticsConsent(cookieHeader: string): AnalyticsConsent {
  const value = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))
    ?.split('=')[1]
  return value === 'accepted' || value === 'declined' ? value : null
}
