import { listBooks } from '@/modules/catalog/application'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { LaunchHome } from '@/modules/launch/ui/PublicPages'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'

export async function generateMetadata(props: LaunchPageProps) {
  const { locale } = await launchPageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, '', c.hero, c.heroLead)
}
export default async function Home(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <LaunchHome context={context} books={listBooks()} />
    </SiteFrame>
  )
}
