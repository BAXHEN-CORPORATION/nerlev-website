import { notFound } from 'next/navigation'
import { getBookBySlug } from '@/modules/catalog/application'
import { coverFor } from '@/modules/catalog/domain'
import { getPublicBookPurchase } from '@/modules/launch/actions'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { ChristmasBookPage, OtherBookPage } from '@/modules/launch/ui/PublicPages'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { absoluteUrl, assetUrl } from '@/shared/seo/site-url'

type Props = LaunchPageProps & { params: Promise<{ locale: string; slug: string }> }
export async function generateMetadata(props: Props) {
  const { locale } = await launchPageContext(props)
  const { slug } = await props.params
  const book = getBookBySlug(slug)
  return book
    ? publicMetadata(locale, `/livros/${slug}`, book.title[locale], book.subtitle[locale])
    : {}
}
export default async function BookPage(props: Props) {
  const { locale, context } = await launchPageContext(props)
  const { slug } = await props.params
  const book = getBookBySlug(slug)
  if (!book) notFound()
  const purchase =
    book.id === 'B01'
      ? await getPublicBookPurchase({ bookCode: 'B01', locale, country: context.country })
      : null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title[locale],
    description: book.subtitle[locale],
    author: { '@type': 'Person', name: book.author },
    image: assetUrl(coverFor(book, locale).src),
    url: absoluteUrl(locale, `/livros/${slug}`),
    inLanguage: book.editionLanguage ?? locale,
  }
  return (
    <SiteFrame locale={locale} country={context.country}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      {book.id === 'S01' ? (
        <ChristmasBookPage context={context} />
      ) : (
        <OtherBookPage context={context} book={book} purchase={purchase} />
      )}
    </SiteFrame>
  )
}
