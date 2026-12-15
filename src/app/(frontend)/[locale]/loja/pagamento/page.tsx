import Link from 'next/link'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { getStorePaymentResult } from '@/modules/store/actions'
import { StoreOrderPage } from '@/modules/store/ui'
import {
  storePageContext,
  storePageTitles,
  storePrivateMetadata,
  type StorePageProps,
} from '@/modules/store/page-context'
export const metadata = storePrivateMetadata
export default async function Payment(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  const query = await props.searchParams
  const order =
    typeof query?.session_id === 'string' ? await getStorePaymentResult(query.session_id) : null
  return (
    <SiteFrame locale={locale} country={data.country}>
      {order ? (
        <StoreOrderPage order={order} />
      ) : (
        <main id="conteudo" className="nl-store">
          <div className="store-wrap store-page store-stack">
            <h1>{storePageTitles[locale].order}</h1>
            <p>{storePageTitles[locale].unavailable}</p>
            <Link className="btn btn--primary" href={`/${locale}/loja/pedido/recuperar`}>
              {storePageTitles[locale].recovery}
            </Link>
          </div>
        </main>
      )}
    </SiteFrame>
  )
}
