import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { isValidLocale } from '@/lib/i18n/routing'
import { parseAttribution } from '@/shared/attribution/parse-attribution'
import { QuizFlow } from '@/modules/quiz/ui'
import { buildAlternates } from '@/shared/seo/alternates'
import { getLaunchContext } from '@/modules/launch/actions'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/descobrir'>): Promise<Metadata> {
  const { locale } = await params
  if (!isValidLocale(locale)) return {}
  const t = await getTranslations({ locale, namespace: 'home' })
  const title = `NerLev — ${t('ctaQuiz')}`
  return {
    title,
    alternates: buildAlternates(locale, '/descobrir'),
    openGraph: { title, locale, type: 'website' },
  }
}
export default async function DiscoverPage({
  params,
  searchParams,
}: PageProps<'/[locale]/descobrir'>) {
  const { locale } = await params
  if (!isValidLocale(locale)) notFound()
  setRequestLocale(locale)
  const sp = await searchParams
  const headerList = await headers()
  const attribution = parseAttribution(sp, headerList.get('referer'))
  const context = await getLaunchContext({ locale })
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo" className="quiz-public-shell">
        <QuizFlow locale={locale} attribution={attribution} />
      </main>
    </SiteFrame>
  )
}
