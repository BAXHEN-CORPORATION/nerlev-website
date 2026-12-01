import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { PaymentResult } from '@/modules/launch/ui/OrderViews'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
export default async function Payment(props: LaunchPageProps) {
  const { locale, context, query } = await launchPageContext(props)
  const sessionId = typeof query.session_id === 'string' ? query.session_id : null
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec sec--tight">
          <div className="wrap wrap--mid">
            <PaymentResult locale={locale} sessionId={sessionId} />
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
