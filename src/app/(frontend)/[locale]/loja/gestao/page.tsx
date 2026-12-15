import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { StaffLogin } from '@/modules/launch/ui/StaffLogin'
import { getStoreOperations } from '@/modules/store/actions'
import { StoreManagement } from '@/modules/store/ui'
import {
  storePageContext,
  storePageTitles,
  storePrivateMetadata,
  type StorePageProps,
} from '@/modules/store/page-context'
export const metadata = storePrivateMetadata
export default async function Management(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  const operations = await getStoreOperations()
  return (
    <SiteFrame locale={locale} country={data.country}>
      {operations ? (
        <StoreManagement operations={operations} locale={locale} />
      ) : (
        <main id="conteudo" className="nl-store">
          <div className="store-wrap store-page store-narrow">
            <StaffLogin locale={locale} title={storePageTitles[locale].management} />
          </div>
        </main>
      )}
    </SiteFrame>
  )
}
