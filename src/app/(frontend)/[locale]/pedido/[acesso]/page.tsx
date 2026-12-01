import { getOrderByAccessToken } from '@/modules/commerce/actions'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { OrderDetails, RecoverOrderForm } from '@/modules/launch/ui/OrderViews'
import { launchCopy } from '@/modules/launch/content/copy'
import { ContactLinks } from '@/modules/launch/ui/ContactLinks'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
type Props = LaunchPageProps & { params: Promise<{ locale: string; acesso: string }> }
export default async function Order(props: Props) {
  const { locale, context } = await launchPageContext(props)
  const { acesso } = await props.params
  let order = null,
    unavailable = false
  try {
    order = await getOrderByAccessToken(acesso)
  } catch {
    unavailable = true
  }
  const c = launchCopy(locale)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec sec--tight">
          <div className="wrap wrap--mid">
            {unavailable ? (
              <div className="stack stack--lg">
                <h1 id="h1">{c.unavailable}</h1>
                <p>{c.genericError}</p>
                <p>
                  <ContactLinks />
                </p>
              </div>
            ) : order ? (
              <OrderDetails order={order} locale={locale} />
            ) : (
              <RecoverOrderForm locale={locale} />
            )}
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
