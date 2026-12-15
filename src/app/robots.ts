import type { MetadataRoute } from 'next'
import { routing } from '@/lib/i18n/routing'
import { siteUrl } from '@/shared/seo/site-url'

export default function robots(): MetadataRoute.Robots {
  const privatePaths = [
    'pedido',
    'pagamento',
    'reserva',
    'resultado',
    'gestao',
    'igreja/entregas',
    'loja/pedido',
    'loja/pagamento',
    'loja/gestao',
    'loja/newsletter',
    'loja/carrinho',
  ]
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api',
          ...routing.locales.flatMap((locale) => privatePaths.map((p) => `/${locale}/${p}`)),
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
