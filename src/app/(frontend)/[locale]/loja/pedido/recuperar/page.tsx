import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { StoreRecoveryPage } from '@/modules/store/ui'
import {
  storePageContext,
  storePrivateMetadata,
  type StorePageProps,
} from '@/modules/store/page-context'
export const metadata = storePrivateMetadata
export default async function Recover(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StoreRecoveryPage locale={locale} />
    </SiteFrame>
  )
}
