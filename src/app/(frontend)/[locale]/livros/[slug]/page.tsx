import { notFound } from 'next/navigation'
import { getBookBySlug } from '@/modules/catalog/application'
import { coverFor } from '@/modules/catalog/domain'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { publicMetadata } from '@/modules/launch/ui/page-context'
import { absoluteUrl, assetUrl } from '@/shared/seo/site-url'
import { StoreProductPage } from '@/modules/store/ui'
import { storePageContext, type StorePageProps } from '@/modules/store/page-context'

type Props = StorePageProps & { params: Promise<{ locale: string; slug: string }> }
export async function generateMetadata(props: Props) {
  const { locale, data } = await storePageContext(props)
  const { slug } = await props.params
  const book = getBookBySlug(slug)
  return book && data.products.some((p) => p.bookCode === book.code)
    ? publicMetadata(locale, `/livros/${slug}`, book.title[locale], book.subtitle[locale])
    : {}
}
export default async function BookPage(props: Props) {
  const { locale, data } = await storePageContext(props)
  const { slug } = await props.params
  const book = getBookBySlug(slug)
  if (!book) notFound()
  const product =
    data.products.find((p) => p.bookCode === book.code && p.domesticEnabled !== false) ??
    data.products.find((p) => p.bookCode === book.code)
  if (!product) notFound()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: product.title,
    description: product.subtitle,
    author: { '@type': 'Person', name: book.author },
    image: assetUrl(coverFor(book, product.editionLanguage).src),
    url: absoluteUrl(locale, `/livros/${slug}`),
    inLanguage: product.editionLanguage,
  }
  return (
    <SiteFrame locale={locale} country={data.country}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <StoreProductPage data={data} book={book} product={product} />
    </SiteFrame>
  )
}
