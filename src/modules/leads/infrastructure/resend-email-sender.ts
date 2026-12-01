import 'server-only'
import { Resend } from 'resend'
import { getTranslations } from 'next-intl/server'
import { serverEnv } from '@/shared/infrastructure/env/env.server'
import type { EmailSender, QuizResultSummary } from '../application/email-sender'
import { QuizResultEmail } from './emails/QuizResultEmail'

const bookLabels: Record<string, string> = {
  pt: 'Ver o livro',
  en: 'View the book',
  es: 'Ver el libro',
  fr: 'Voir le livre',
}

export function createResendEmailSender(): EmailSender {
  return {
    async sendQuizResultEmail(to: string, locale: string, summary: QuizResultSummary) {
      // Configuration failure is a send failure, so the caller can preserve the saved lead.
      const from = serverEnv.EMAIL_FROM
      if (!serverEnv.RESEND_API_KEY || !from || from.includes('@resend.dev')) {
        throw new Error('Transactional email sender is not configured')
      }
      const resend = new Resend(serverEnv.RESEND_API_KEY)
      const t = await getTranslations({ locale, namespace: 'results' })
      const result = await resend.emails.send({
        from,
        replyTo: 'baxhentech@gmail.com',
        to,
        subject: `${t('emailSubject')} — ${summary.themeLabel}`,
        react: QuizResultEmail({
          greeting: t('emailGreeting'),
          themeLabel: summary.themeLabel,
          tipsTitle: t('tipsTitle'),
          tips: summary.tips,
          bookTitle: summary.bookTitle,
          bookCtaLabel: summary.bookUrl ? (bookLabels[locale] ?? 'View the book') : undefined,
          bookUrl: summary.bookUrl,
          footer: t('emailFooter'),
        }),
      })
      if (result.error || !result.data?.id)
        throw new Error('Transactional email provider unavailable')
    },
  }
}
