import { notFound } from 'next/navigation'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { loadStoreOrder } from '@/modules/store/actions'
import { StoreOrderPage } from '@/modules/store/ui'
import {
  storePageContext,
  storePrivateMetadata,
  type StorePageProps,
} from '@/modules/store/page-context'
export const metadata = storePrivateMetadata
type Props = StorePageProps & { params: Promise<{ locale: string; token: string }> }
export default async function Order(props: Props) {
  const { locale, data } = await storePageContext(props)
  const { token } = await props.params
  const order = await loadStoreOrder(token)
  if (!order) notFound()
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StoreOrderPage order={order} />
    </SiteFrame>
  )
}
