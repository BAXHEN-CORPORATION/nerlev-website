import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { InterestReceipt } from '@/modules/launch/ui/PurchaseForms'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
export default async function InterestConfirmation(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec">
          <div className="wrap wrap--narrow">
            <InterestReceipt locale={locale} />
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
