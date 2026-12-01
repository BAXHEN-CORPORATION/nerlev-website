import { afterEach, describe, expect, it, vi } from 'vitest'
// Metadata uses the real locale configuration; navigation widgets need a running Next runtime.
vi.mock('next-intl/navigation', () => ({ createNavigation: () => ({}) }))

async function loadSiteUrls(mode: 'production' | 'development' | 'test', configuredUrl?: string) {
  vi.resetModules()
  vi.stubEnv('NODE_ENV', mode)
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', configuredUrl)
  const urls = await import('../../src/shared/seo/site-url')
  const { buildAlternates } = await import('../../src/shared/seo/alternates')
  return { ...urls, buildAlternates }
}
afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('public site origin', () => {
  it('uses the public NerLev origin for production canonicals, hreflang, assets and customer links when the variable is missing', async () => {
    const { siteUrl, absoluteUrl, assetUrl, buildAlternates } = await loadSiteUrls('production')
    expect(siteUrl()).toBe('https://nerlev.com')
    expect(absoluteUrl('pt')).toBe('https://nerlev.com/pt')
    expect(buildAlternates('pt')).toEqual({
      canonical: 'https://nerlev.com/pt',
      languages: {
        pt: 'https://nerlev.com/pt',
        en: 'https://nerlev.com/en',
        es: 'https://nerlev.com/es',
        fr: 'https://nerlev.com/fr',
      },
    })
    expect(assetUrl('/books/s01/cover-candidate-1200.jpg')).toBe(
      'https://nerlev.com/books/s01/cover-candidate-1200.jpg',
    )
    expect(absoluteUrl('en', '/pedido/private-example')).toBe(
      'https://nerlev.com/en/pedido/private-example',
    )
  })
  it.each(['development', 'test'] as const)(
    'keeps localhost for %s without an explicit origin',
    async (mode) => {
      const { siteUrl, absoluteUrl } = await loadSiteUrls(mode)
      expect(siteUrl()).toBe('http://localhost:3000')
      expect(absoluteUrl('pt', 'livros')).toBe('http://localhost:3000/pt/livros')
    },
  )
  it.each(['production', 'development', 'test'] as const)(
    'honors an explicit HTTPS override and removes its trailing slash in %s',
    async (mode) => {
      const { siteUrl, absoluteUrl, assetUrl, buildAlternates } = await loadSiteUrls(
        mode,
        'https://preview.example.test/',
      )
      expect(siteUrl()).toBe('https://preview.example.test')
      expect(absoluteUrl('fr', '/livros')).toBe('https://preview.example.test/fr/livros')
      expect(assetUrl('brand/nerlev-launch-logo.png')).toBe(
        'https://preview.example.test/brand/nerlev-launch-logo.png',
      )
      expect(buildAlternates('es', '/livros').languages.pt).toBe(
        'https://preview.example.test/pt/livros',
      )
    },
  )
  it('preserves an explicit local server origin for isolated production-mode tests', async () => {
    const { siteUrl, absoluteUrl } = await loadSiteUrls('production', 'http://127.0.0.1:3100/')
    expect(siteUrl()).toBe('http://127.0.0.1:3100')
    expect(absoluteUrl('pt', '/igrejas/unanimis-setubal/natal')).toBe(
      'http://127.0.0.1:3100/pt/igrejas/unanimis-setubal/natal',
    )
  })
  it('treats a blank production variable as absent', async () => {
    const { siteUrl } = await loadSiteUrls('production', ' ')
    expect(siteUrl()).toBe('https://nerlev.com')
  })
  it.each(['not-a-url', 'ftp://example.test'])(
    'rejects invalid explicit configuration instead of silently publishing incorrect URLs: %s',
    async (configured) => {
      await expect(loadSiteUrls('production', configured)).rejects.toThrow(
        'Invalid public environment variables',
      )
    },
  )
})
