import { getAdminCommerceOverview } from '@/modules/commerce/actions'
import { getLaunchContext } from '@/modules/launch/actions'
import { resolveStaffPrincipal } from '@/modules/launch/infrastructure/auth'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { StaffLogin } from '@/modules/launch/ui/StaffLogin'
import { AdminOperations } from '@/modules/launch/ui/AdminOperations'
import { operationsCopy } from '@/modules/launch/content/operations-copy'
import {
  launchPageContext,
  privateMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
export const metadata = privateMetadata
export default async function Operations(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props),
    principal = await resolveStaffPrincipal(),
    t = operationsCopy(locale)
  const local =
    principal?.role === 'admin' ? await getLaunchContext({ locale, country: 'PT' }) : null
  const overview = principal?.role === 'admin' ? await getAdminCommerceOverview() : null
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec sec--tight">
          <div className="wrap">
            {!principal ? (
              <div className="wrap--mid">
                <StaffLogin locale={locale} title={t.title} />
              </div>
            ) : principal.role !== 'admin' ? (
              <div className="stack stack--lg">
                <h1 id="h1">{t.restricted}</h1>
                <a className="btn btn--primary" href={`/${locale}/igreja/entregas`}>
                  {t.delivery}
                </a>
              </div>
            ) : (
              overview && (
                <AdminOperations
                  locale={locale}
                  initial={overview}
                  points={local?.kind === 'portugal' ? local.points : []}
                />
              )
            )}
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
