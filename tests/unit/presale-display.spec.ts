import { describe, expect, it } from 'vitest'
import type { SalesOffer } from '../../src/modules/commerce/domain/types'
import { presaleDeadline, presaleDisplay } from '../../src/modules/launch/content/presale-display'
const offer: SalesOffer = {
  id: 'offer',
  revision: 1,
  bookCode: 'S01',
  bookTitle: 'Livro',
  editionLanguage: 'pt',
  unitAmountMinor: 1000,
  currency: 'EUR',
  marketCountry: 'PT',
  closesOn: '2030-12-25',
  closingAt: '2030-12-25T23:59:00Z',
  termsVersion: 'v1',
  privacyVersion: 'v1',
  status: 'active',
  legalReady: true,
  paymentEnabled: true,
}
describe('public pre-order timing', () => {
  it('distinguishes a future launch from a temporary payment configuration problem', () => {
    const now = new Date('2030-12-01T12:00:00Z')
    expect(
      presaleDisplay({ ...offer, opensAt: '2030-12-10T12:00:00Z' }, false, 'pt', now).kind,
    ).toBe('upcoming')
    expect(presaleDisplay({ ...offer, status: 'draft' }, false, 'pt', now).kind).toBe('upcoming')
    const unavailable = presaleDisplay(offer, false, 'pt', now)
    expect(unavailable.kind).toBe('unavailable')
    expect(unavailable.title).not.toContain('anunciada')
  })
  it('keeps new payments available at the last allowed instant and explains existing sessions afterwards', () => {
    expect(presaleDisplay(offer, true, 'pt', new Date('2030-12-25T23:28:00Z')).canCheckout).toBe(
      true,
    )
    const ending = presaleDisplay(offer, false, 'pt', new Date('2030-12-25T23:28:00.001Z'))
    expect(ending.kind).toBe('ending')
    expect(ending.canCheckout).toBe(false)
    expect(ending.deadline).toContain('23:28')
    expect(ending.sessionDeadline).toContain('23:59')
    expect(ending.processingNote).toContain('posteriormente')
  })
  it('shows closure after the real deadline even if an old draft flag remains', () => {
    for (const status of ['active', 'draft'] as const) {
      const closed = presaleDisplay(
        { ...offer, status },
        false,
        'pt',
        new Date('2030-12-25T23:59:00Z'),
      )
      expect(closed.kind).toBe('closed')
      expect(closed.title).not.toContain('anunciada')
      expect(closed.sessionDeadline).toContain('tinham como limite')
    }
  })
  it.each(['pt', 'en', 'es', 'fr'] as const)(
    'uses the configured year and Lisbon-local times in %s',
    (locale) => {
      const display = presaleDisplay(offer, false, locale, new Date('2030-12-25T23:30:00Z'))
      expect(display.deadline).toContain('2030')
      expect(display.deadline).toContain('23:28')
      expect(display.sessionDeadline).toContain('23:59')
      expect(display.sessionDeadline).toContain('2030')
    },
  )
  it('formats Lisbon summer time rather than treating all deadlines as UTC', () => {
    const summer = { ...offer, closesOn: '2031-07-25', closingAt: '2031-07-25T22:59:00Z' }
    const display = presaleDisplay(summer, false, 'pt', new Date('2031-07-25T22:30:00Z'))
    expect(display.kind).toBe('ending')
    expect(display.deadline).toContain('23:28')
    expect(display.sessionDeadline).toContain('23:59')
  })
  it('keeps an unpublished schedule tentative and never inserts a hardcoded campaign year', () => {
    const planned = { ...offer, status: 'draft' as const, closingAt: null, closesOn: '2032-12-25' }
    expect(presaleDisplay(planned, false, 'pt', new Date('2032-01-01')).kind).toBe('upcoming')
    expect(presaleDeadline(planned, 'pt')).toContain('2032')
    expect(presaleDeadline(planned, 'pt')).toContain('previsto')
  })
  it('does not present an invalid schedule as a future open offer', () => {
    expect(
      presaleDisplay({ ...offer, opensAt: '2031-01-01' }, false, 'pt', new Date('2030-12-01')).kind,
    ).toBe('unavailable')
    expect(
      presaleDisplay({ ...offer, closingAt: null }, true, 'pt', new Date('2030-12-01')).canCheckout,
    ).toBe(false)
  })
})
