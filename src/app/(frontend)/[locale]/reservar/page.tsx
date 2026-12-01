import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { InterestForm } from '@/modules/launch/ui/PurchaseForms'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
export const metadata = privateMetadata
export default async function Interest(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  const c = launchCopy(locale)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec sec--tight">
          <div className="wrap wrap--mid">
            <div className="sec-head">
              <span className="eyebrow">{c.free}</span>
              <h1 id="h1">{context.kind === 'international' ? c.noInternational : c.freeCta}</h1>
              <p className="lead">{context.kind === 'international' ? c.newsText : c.freeNote}</p>
            </div>
            <InterestForm context={context} />
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
