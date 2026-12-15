import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { StoreSubscriptionForm } from '@/modules/store/subscription-form'
import {
  storePageContext,
  storePrivateMetadata,
  type StorePageProps,
} from '@/modules/store/page-context'
export const metadata = storePrivateMetadata
export default async function Confirm(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  const query = await props.searchParams
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StoreSubscriptionForm
        locale={locale}
        kind="confirm"
        token={typeof query?.token === 'string' ? query.token : ''}
      />
    </SiteFrame>
  )
}
