import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { PartnersPage } from '@/modules/launch/ui/PublicPages'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
export async function generateMetadata(props: LaunchPageProps) {
  const { locale } = await launchPageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, '/parceiros', c.churches, c.partnerLead)
}
export default async function Partners(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <PartnersPage locale={locale} />
    </SiteFrame>
  )
}
