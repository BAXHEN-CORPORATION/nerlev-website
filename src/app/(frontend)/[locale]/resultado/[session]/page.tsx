import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { isValidLocale } from '@/lib/i18n/routing'
import { getQuizResult } from '@/modules/quiz/actions'
import { getThemeById } from '@/modules/quiz/definitions/v1'
import { listBooks } from '@/modules/catalog/application'
import { BookCover } from '@/modules/catalog/ui'
import { LeadCaptureForm } from '@/modules/leads/ui'
import { getStorefrontData } from '@/modules/store/actions'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { launchCopy } from '@/modules/launch/content/copy'
import { institutionalText } from '@/modules/launch/content/institutional'

export const metadata: Metadata = { robots: { index: false, follow: false } }
export default async function ResultPage({ params }: PageProps<'/[locale]/resultado/[session]'>) {
  const { locale, session } = await params
  if (!isValidLocale(locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('results'),
    c = launchCopy(locale),
    context = await getStorefrontData(locale)
  const result = await getQuizResult({ sessionId: session })
  if (!result || !result.primaryThemeId)
    return (
      <SiteFrame locale={locale} country={context.country}>
        <main id="conteudo">
          <section className="sec">
            <div className="wrap wrap--narrow stack">
              <h1>{t('notFoundTitle')}</h1>
              <p>{t('notFoundBody')}</p>
            </div>
          </section>
        </main>
      </SiteFrame>
    )
  const primaryTheme = getThemeById(result.primaryThemeId),
    secondaryTheme = result.secondaryThemeId ? getThemeById(result.secondaryThemeId) : null
  const book = listBooks().find(
    (b) => b.code === 'B01' && b.canonicalTheme === result.primaryThemeId,
  )
  if (!primaryTheme) notFound()
  return (
    <SiteFrame locale={locale} country={context.country}>
      <main id="conteudo">
        <section className="sec">
          <div className="wrap wrap--narrow stack stack--lg">
            <div className="stack">
              <span className="eyebrow">{t('title')}</span>
              <h1>{primaryTheme.label[locale]}</h1>
              {secondaryTheme && (
                <p>
                  {t('secondaryLabel')}: {secondaryTheme.label[locale]}
                </p>
              )}
              <p className="lead">{primaryTheme.explanation[locale]}</p>
            </div>
            <section className="panel stack">
              <h2>{t('tipsTitle')}</h2>
              <ul className="quiz-tips">
                {primaryTheme.tips.map((tip, index) => (
                  <li key={index}>{tip[locale]}</li>
                ))}
              </ul>
            </section>
            {book ? (
              <section className="quiz-book panel stack">
                <div className="quiz-book__cover">
                  <BookCover book={book} locale={locale} alt={book.title[locale]} />
                </div>
                <div className="stack">
                  <h2>{book.title[locale]}</h2>
                  <a className="btn btn--primary" href={`/${locale}/comprar/B01-${locale}`}>
                    {c.options}
                  </a>
                  <a className="link-btn" href={`/${locale}/livros/${book.slug}`}>
                    {c.books}
                  </a>
                </div>
              </section>
            ) : (
              <p>{t('bookComingSoon')}</p>
            )}
            <LeadCaptureForm sessionId={session} locale={locale} hasBook={!!book} />
            <section className="panel stack">
              <span className="eyebrow">NerLev</span>
              <h2>{c.missionTitle}</h2>
              <p>{c.missionText}</p>
              <a className="btn btn--secondary" href={`/${locale}/loja/sugestoes`}>
                {institutionalText[locale].suggestions}
              </a>
            </section>
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}
