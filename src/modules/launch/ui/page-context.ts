import 'server-only'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { isValidLocale, type Locale } from '@/lib/i18n/routing'
import { getLaunchContext } from '@/modules/launch/actions'
import { buildAlternates } from '@/shared/seo/alternates'

export type LaunchPageProps = {
  params: Promise<{ locale: string }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}
export async function launchPageContext(props: LaunchPageProps) {
  const { locale } = await props.params
  if (!isValidLocale(locale)) notFound()
  setRequestLocale(locale)
  const query = (await props.searchParams) ?? {}
  const campaign =
    typeof query.campaign === 'string' && /^[a-z0-9-]{1,120}$/.test(query.campaign)
      ? query.campaign
      : undefined
  const context = await getLaunchContext({ locale, campaignSlug: campaign })
  return { locale, context, query }
}
export function publicMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: { title, description, locale, type: 'website' },
  }
}
export const privateMetadata: Metadata = { robots: { index: false, follow: false } }
