import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { StoreCartPage } from '@/modules/store/ui'
import {
  storePageContext,
  storePrivateMetadata,
  type StorePageProps,
} from '@/modules/store/page-context'
export const metadata = storePrivateMetadata
export default async function Cart(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StoreCartPage data={data} />
    </SiteFrame>
  )
}
