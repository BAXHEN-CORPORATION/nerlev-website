import type { Book } from './book'

// Canonical ID from site-definitions-now-future.md §3.3: B01_when-i-am-afraid_davi.
// The slug is the canonical, English-based identity and stays the same across
// locales — only the presented title/subtitle change (spec §80).
export const books: Book[] = [
  {
    id: 'B01',
    code: 'B01',
    slug: 'when-i-am-afraid-davi',
    canonicalTheme: 'fear',
    title: {
      pt: 'Quando tenho medo',
      en: "When I'm Afraid",
      es: 'Cuando tengo miedo',
      fr: "Quand j'ai peur",
    },
    subtitle: {
      pt: 'Uma história de Davi',
      en: 'A Story of David',
      es: 'Una historia de David',
      fr: 'Une histoire de David',
    },
    author: 'Leonardo Rebouças Batista',
    cover: {
      src: '/books/b01/cover.webp',
      width: 2513,
      height: 2550,
    },
    coverByLocale: {
      en: { src: '/books/b01/cover.en.webp', width: 2513, height: 2550 },
    },
    amazonUrl: 'https://www.amazon.es/dp/B0HKYZ1LHN',
    amazonUrlByLocale: {
      en: 'https://www.amazon.com/dp/B0HLP4SH2D',
      es: 'https://www.amazon.es/dp/B0HLZJR56N',
      fr: 'https://www.amazon.fr/dp/B0HNV6G6DH',
    },
  },
  {
    id: 'S01', code: 'S01', slug: 'he-took-my-place-davi', editionLanguage: 'pt',
    title: { pt: 'Ele tomou o meu lugar', en: 'Ele tomou o meu lugar', es: 'Ele tomou o meu lugar', fr: 'Ele tomou o meu lugar' },
    subtitle: { pt: 'Uma história de Davi', en: 'Uma história de Davi', es: 'Uma história de Davi', fr: 'Uma história de Davi' },
    author: 'Leonardo Rebouças Batista',
    cover: { src: '/books/s01/cover-candidate-1200.jpg', width: 1200, height: 1218 },
    // Registered editorial destinations; public buying still requires the CMS country/edition verification.
    amazonUrl: 'https://www.amazon.es/dp/B0HRPJVH9S',
    amazonUrlByLocale: { en: 'https://www.amazon.com/dp/B0HRPNB6K3' },
  },
]
