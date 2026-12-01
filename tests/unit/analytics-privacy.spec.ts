import { describe, expect, it } from 'vitest'
import { isPrivateAnalyticsPath, readAnalyticsConsent } from '@/modules/analytics/domain/consent'

describe('analytics privacy boundary', () => {
  it.each(['pt', 'en', 'es', 'fr'])('excludes private buyer and delivery paths in %s', (locale) => {
    for (const suffix of [
      'pedido/private-secret',
      'pagamento/resultado',
      'reserva/confirmada',
      'resultado/session-secret',
      'igreja/entregas',
      'gestao/pedidos',
    ]) {
      expect(isPrivateAnalyticsPath(`/${locale}/${suffix}`)).toBe(true)
    }
  })
  it('excludes administration and API paths', () => {
    expect(isPrivateAnalyticsPath('/admin')).toBe(true)
    expect(isPrivateAnalyticsPath('/admin/collections/users')).toBe(true)
    expect(isPrivateAnalyticsPath('/api/stripe/webhook')).toBe(true)
  })
  it('allows only the public content boundary', () => {
    expect(isPrivateAnalyticsPath('/pt/livros/he-took-my-place-davi/amostra')).toBe(false)
    expect(isPrivateAnalyticsPath('/pt/igrejas/unanimis-setubal/natal')).toBe(false)
  })
  it('requires an explicit valid analytics choice', () => {
    expect(readAnalyticsConsent('')).toBeNull()
    expect(readAnalyticsConsent('nerlev_analytics_consent=true')).toBeNull()
    expect(readAnalyticsConsent('nerlev_analytics_consent=accepted-extra')).toBeNull()
    expect(readAnalyticsConsent('other=accepted; nerlev_analytics_consent=declined')).toBe(
      'declined',
    )
    expect(readAnalyticsConsent('nerlev_analytics_consent=accepted')).toBe('accepted')
  })
})
