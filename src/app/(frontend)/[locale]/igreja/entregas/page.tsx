import { resolveStaffPrincipal } from '@/modules/launch/infrastructure/auth'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { DeliveryConsole } from '@/modules/launch/ui/OrderViews'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
export default async function Delivery(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  const principal = await resolveStaffPrincipal()
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec sec--tight">
          <div className="wrap wrap--mid">
            <DeliveryConsole locale={locale} authenticated={principal !== null} />
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
