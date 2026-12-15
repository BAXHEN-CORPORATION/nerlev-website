import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { publicMetadata } from '@/modules/launch/ui/page-context'
import { StoreAudiencePage } from '@/modules/store/ui'
import {
  storePageContext,
  storePageTitles,
  type StorePageProps,
} from '@/modules/store/page-context'
export async function generateMetadata(props: StorePageProps) {
  const { locale } = await storePageContext(props)
  return publicMetadata(
    locale,
    '/loja/novidades',
    storePageTitles[locale].news,
    storePageTitles[locale].description,
  )
}
export default async function News(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StoreAudiencePage data={data} kind="newsletter" />
    </SiteFrame>
  )
}
