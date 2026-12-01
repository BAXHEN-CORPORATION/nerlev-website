import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { TermsPage } from '@/modules/launch/ui/PublicPages'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
export async function generateMetadata(props: LaunchPageProps) {
  const { locale } = await launchPageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, '/termos', c.terms, c.legalLead)
}
export default async function Terms(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <TermsPage context={context} />
    </SiteFrame>
  )
}
