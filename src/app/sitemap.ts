import type { MetadataRoute } from 'next'
import { routing } from '@/lib/i18n/routing'
import { listBooks } from '@/modules/catalog/application'
import { absoluteUrl } from '@/shared/seo/site-url'

// /resultado/* is dynamic per anonymous session and already noindex — excluded here.

function languageMap(path: string): Record<string, string> {
  return Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, path)]))
}

export default function sitemap(): MetadataRoute.Sitemap {
  const books = listBooks().filter((book) => book.code === 'B01')
  const entries: MetadataRoute.Sitemap = []

  for (const locale of routing.locales) {
    entries.push({
      url: absoluteUrl(locale, ''),
      alternates: { languages: languageMap('') },
    })
    entries.push({
      url: absoluteUrl(locale, '/livros'),
      alternates: { languages: languageMap('/livros') },
    })
    for (const path of [
      '/missao',
      '/ajuda',
      '/parceiros',
      '/termos',
      '/privacidade',
      '/descobrir',
      '/loja/novidades',
      '/loja/sugestoes',
    ]) {
      entries.push({ url: absoluteUrl(locale, path), alternates: { languages: languageMap(path) } })
    }
    for (const book of books) {
      entries.push({
        url: absoluteUrl(locale, `/livros/${book.slug}`),
        alternates: { languages: languageMap(`/livros/${book.slug}`) },
      })
    }
    for (const edition of ['pt', 'en', 'es', 'fr']) {
      const path = `/comprar/B01-${edition}`
      entries.push({ url: absoluteUrl(locale, path), alternates: { languages: languageMap(path) } })
    }
  }

  return entries
}
