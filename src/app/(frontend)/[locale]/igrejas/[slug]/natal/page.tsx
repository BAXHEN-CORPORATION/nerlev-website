import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { isValidLocale } from '@/lib/i18n/routing'
import { getLaunchContext } from '@/modules/launch/actions'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { CampaignPage } from '@/modules/launch/ui/PublicPages'
import { publicMetadata, type LaunchPageProps } from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
type Props = LaunchPageProps & { params: Promise<{ locale: string; slug: string }> }
export async function generateMetadata(props: Props) {
  const { locale, slug } = await props.params
  if (!isValidLocale(locale)) return {}
  const c = launchCopy(locale)
  return publicMetadata(locale, `/igrejas/${slug}/natal`, c.christmas, c.partnerLead)
}
export default async function ChurchCampaign(props: Props) {
  const { locale, slug } = await props.params
  if (!isValidLocale(locale)) notFound()
  setRequestLocale(locale)
  const context = await getLaunchContext({ locale, campaignSlug: slug })
  return (
    <SiteFrame locale={locale} country={context.country}>
      <CampaignPage context={context} slug={slug} />
    </SiteFrame>
  )
}
