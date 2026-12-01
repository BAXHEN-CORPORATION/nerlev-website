import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { PresaleForm } from '@/modules/launch/ui/PurchaseForms'
import { Offers } from '@/modules/launch/ui/Offers'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
import { paymentCopy } from '@/modules/launch/content/payment-copy'
import { presaleDisplay } from '@/modules/launch/content/presale-display'
export const metadata = privateMetadata
export default async function Presale(props: LaunchPageProps) {
  const { locale, context, query } = await launchPageContext(props)
  const c = launchCopy(locale),
    p = paymentCopy(locale)
  const sale =
    context.kind === 'portugal'
      ? presaleDisplay(context.offer, context.checkoutAvailable, locale)
      : null
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec sec--tight">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">{c.presale}</span>
              <h1 id="h1">{sale?.canCheckout ? c.buy : (sale?.title ?? c.presale)}</h1>
              <p className="lead">{c.paidText}</p>
            </div>
            {query.cancelled === '1' && (
              <div className="notice notice--info">
                <div className="stack">
                  <h2>{p.cancelledReturn}</h2>
                  <p>{p.cancelledReturnText}</p>
                  <a href={`/${locale}/pedido/recuperar`}>{c.track}</a>
                </div>
              </div>
            )}
            {context.kind === 'portugal' && sale?.canCheckout ? (
              <PresaleForm context={context} />
            ) : (
              <Offers context={context} />
            )}
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
