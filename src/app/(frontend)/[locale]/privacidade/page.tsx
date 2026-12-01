import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { PrivacyPage } from '@/modules/launch/ui/PrivacyPage'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
export async function generateMetadata(props: LaunchPageProps) {
  const { locale } = await launchPageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, '/privacidade', c.privacy, c.legalLead)
}
export default async function Privacy(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <PrivacyPage locale={locale} />
    </SiteFrame>
  )
}
