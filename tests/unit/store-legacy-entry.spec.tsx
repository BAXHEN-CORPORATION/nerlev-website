// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
vi.mock('server-only', () => ({}))
vi.mock('../../src/lib/i18n/routing', () => ({
  routing: { locales: ['pt', 'en', 'es', 'fr'] },
  isValidLocale: (value: string) => ['pt', 'en', 'es', 'fr'].includes(value),
}))
vi.mock('../../src/shared/seo/site-url', () => ({
  absoluteUrl: (locale: string, path = '') => `https://unit.example.test/${locale}${path}`,
  siteUrl: () => 'https://unit.example.test',
}))
vi.mock('../../src/modules/launch/ui/SupportForms', () => ({ HelpForm: () => null }))
import { GET } from '../../src/app/r/[book]/amazon/route'
import sitemap from '../../src/app/sitemap'
import robots from '../../src/app/robots'
import { InstitutionalLegalPage } from '../../src/modules/launch/ui/InstitutionalPages'
import { institutionalText } from '../../src/modules/launch/content/institutional'
import type { Locale } from '../../src/lib/i18n/routing'

describe('old public entries cannot bypass the audience capture or revive the Christmas offer', () => {
  it('redirects old Amazon links locally, dropping private or attacker-supplied query data', async () => {
    const response = await GET(
      new Request(
        'https://unit.example.test/r/B01/amazon?lang=en&session=private-reference&target=https://evil.example',
      ),
      { params: Promise.resolve({ book: 'B01' }) },
    )
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe('https://unit.example.test/en/comprar/B01-en')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-robots-tag')).toContain('noindex')
  })
  it('keeps an old Christmas link on the catalogue without promoting S01', async () => {
    const response = await GET(new Request('https://unit.example.test/r/S01/amazon?lang=fr'), {
      params: Promise.resolve({ book: 'S01' }),
    })
    expect(response.headers.get('location')).toBe('https://unit.example.test/fr/livros')
  })
  it('does not turn arbitrary book ids or language input into an external redirect', async () => {
    const missing = await GET(new Request('https://unit.example.test/r/unknown/amazon'), {
      params: Promise.resolve({ book: 'unknown' }),
    })
    expect(missing.status).toBe(404)
    const response = await GET(
      new Request('https://unit.example.test/r/B01/amazon?lang=https://evil.example'),
      { params: Promise.resolve({ book: 'b01' }) },
    )
    expect(response.headers.get('location')).toBe('https://unit.example.test/pt/comprar/B01-pt')
  })
  it('indexes B01 and institutional pages while excluding old campaigns, samples and private orders', () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(urls).toContain('https://unit.example.test/pt/livros/when-i-am-afraid-davi')
    expect(urls).toContain('https://unit.example.test/en/privacidade')
    expect(urls.some((url) => /he-took-my-place|amostra|pedido|pagamento|natal/.test(url))).toBe(
      false,
    )
    const rules = robots().rules
    expect(Array.isArray(rules)).toBe(true)
    if (!Array.isArray(rules)) throw new Error('Expected crawler rules')
    expect(rules[0]?.disallow).toContain('/pt/loja/pedido')
    expect(rules[0]?.disallow).toContain('/pt/pedido')
  })
  it.each<Locale>(['pt', 'en', 'es', 'fr'])(
    'renders the legal review notice in %s without claiming legal approval',
    (locale) => {
      const terms = renderToStaticMarkup(<InstitutionalLegalPage locale={locale} kind="terms" />)
      const privacy = renderToStaticMarkup(
        <InstitutionalLegalPage locale={locale} kind="privacy" />,
      )
      expect(terms).toContain(institutionalText[locale].legalPending)
      expect(privacy).toContain(institutionalText[locale].legalPending)
      expect(terms).toContain('Stripe')
      expect(privacy).toContain('Amazon')
      expect(terms).not.toContain('he-took-my-place')
      expect(privacy).not.toContain('he-took-my-place')
    },
  )
})
