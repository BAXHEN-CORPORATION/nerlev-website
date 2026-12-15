import { notFound, redirect } from 'next/navigation'
import { isValidLocale } from '@/lib/i18n/routing'
import { privateMetadata, type LaunchPageProps } from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
export default async function LegacyEntry(props: LaunchPageProps) {
  const { locale } = await props.params
  if (!isValidLocale(locale)) notFound()
  redirect(`/${locale}/loja/novidades`)
}
