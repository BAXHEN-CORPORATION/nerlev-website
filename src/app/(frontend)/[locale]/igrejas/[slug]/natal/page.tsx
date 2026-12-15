import { notFound, redirect } from 'next/navigation'
import { isValidLocale } from '@/lib/i18n/routing'
import { privateMetadata } from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
export default async function LegacyChurchCampaign({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale } = await params
  if (!isValidLocale(locale)) notFound()
  redirect(`/${locale}/parceiros`)
}
