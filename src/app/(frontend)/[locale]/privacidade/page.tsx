import { isValidLocale } from '@/lib/i18n/routing'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { InstitutionalLegalPage } from '@/modules/launch/ui/InstitutionalPages'
import { publicMetadata } from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
import { institutionalText } from '@/modules/launch/content/institutional'
import { storePageContext, type StorePageProps } from '@/modules/store/page-context'

export async function generateMetadata(props: StorePageProps) {
  const { locale } = await props.params
  if (!isValidLocale(locale)) return {}
  const c = launchCopy(locale)
  return publicMetadata(locale, '/privacidade', c.privacy, institutionalText[locale].privacyLead)
}
export default async function Page(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  return (
    <SiteFrame locale={locale} country={data.country}>
      <InstitutionalLegalPage locale={locale} kind="privacy" />
    </SiteFrame>
  )
}
