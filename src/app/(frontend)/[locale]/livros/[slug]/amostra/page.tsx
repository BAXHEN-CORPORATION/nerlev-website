import { notFound, redirect } from 'next/navigation'
import { isValidLocale } from '@/lib/i18n/routing'
import { listBooks } from '@/modules/catalog/application'
import { privateMetadata } from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
/** No approved public B01 sample is published by this site. */
export default async function LegacyBookSample({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  if (!isValidLocale(locale)) notFound()
  const book = listBooks().find((item) => item.slug === slug)
  if (!book) notFound()
  redirect(book.code === 'B01' ? `/${locale}/livros/${book.slug}` : `/${locale}/livros`)
}
