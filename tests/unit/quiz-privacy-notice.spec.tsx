// @vitest-environment jsdom

import { fireEvent, cleanup, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Locale } from '../../src/lib/i18n/routing'
import pt from '../../src/lib/i18n/messages/pt.json'
import en from '../../src/lib/i18n/messages/en.json'
import es from '../../src/lib/i18n/messages/es.json'
import fr from '../../src/lib/i18n/messages/fr.json'

vi.mock('server-only', () => ({}))
vi.mock('../../src/lib/i18n/routing', () => ({
  isValidLocale: (locale: string) => ['pt', 'en', 'es', 'fr'].includes(locale),
}))
const stores = vi.hoisted(() => ({
  upsertLead: vi.fn(),
  linkSession: vi.fn(),
  marketing: vi.fn(),
  research: vi.fn(),
  feedback: vi.fn(),
  email: vi.fn(),
}))
vi.mock('../../src/shared/rate-limit', () => ({ assertWithinRateLimit: vi.fn() }))
vi.mock('../../src/shared/seo/site-url', () => ({
  absoluteUrl: (locale: string, path: string) => `https://unit.example.test/${locale}${path}`,
}))
vi.mock('../../src/modules/quiz/actions', () => ({
  getQuizResult: vi.fn(async () => ({ primaryThemeId: 'fear' })),
}))
vi.mock('../../src/modules/leads/infrastructure', () => ({
  createSupabaseLeadRepository: () => ({
    upsertLead: stores.upsertLead,
    linkSessionToLead: stores.linkSession,
    recordMarketingConsent: stores.marketing,
  }),
  createResendEmailSender: () => ({ sendQuizResultEmail: stores.email }),
}))
vi.mock('../../src/modules/feedback/infrastructure', () => ({
  createSupabaseFeedbackRepository: () => ({
    recordConsent: stores.research,
    saveOpenFeedback: stores.feedback,
  }),
}))

import { QUIZ_PRIVACY_NOTICE_VERSION } from '../../src/modules/quiz/content/privacy-notice'
import { captureQuizLead } from '../../src/modules/leads/actions'
import { LeadCaptureForm } from '../../src/modules/leads/ui/LeadCaptureForm'
import { OpenQuestionsScreen } from '../../src/modules/feedback/ui/OpenQuestionsScreen'

const messages = { pt, en, es, fr }
const sessionId = '00000000-0000-4000-8000-000000000003'

beforeEach(() => {
  for (const mock of Object.values(stores)) mock.mockReset()
  stores.upsertLead.mockResolvedValue({ leadId: 'unit-lead' })
})
afterEach(cleanup)

describe('quiz collection notices and new consent evidence', () => {
  it.each<Locale>(['pt', 'en', 'es', 'fr'])(
    '%s explains linked answers before submission and preserves result email without marketing',
    async (locale) => {
      const copy = messages[locale]
      const done = vi.fn()
      render(
        <NextIntlClientProvider
          locale={locale}
          messages={{ quiz: copy.quiz, forms: copy.forms }}
          timeZone="UTC"
        >
          <OpenQuestionsScreen sessionId={sessionId} locale={locale} onDone={done} />
          <LeadCaptureForm sessionId={sessionId} locale={locale} hasBook={false} />
        </NextIntlClientProvider>,
      )
      const question = copy.quiz.openQuestions
      const lead = copy.forms.leadCapture
      expect(screen.getByText(question.privacyNotice)).toBeTruthy()
      expect(screen.getByText(lead.privacyNotice, { exact: false })).toBeTruthy()
      const links = screen.getAllByRole('link', { name: question.privacyLink })
      expect(links).toHaveLength(2)
      for (const link of links) expect(link.getAttribute('href')).toBe(`/${locale}/privacidade`)
      const researchButton = screen.getByRole('button', { name: question.continueLabel })
      const emailButton = screen.getByRole('button', { name: lead.waitlistSubmitLabel })
      expect(
        links[0]!.compareDocumentPosition(researchButton) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        links[1]!.compareDocumentPosition(emailButton) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()

      const consent = screen.getByRole('checkbox', {
        name: question.consentLabel,
      }) as HTMLInputElement
      expect(consent.checked).toBe(false)
      fireEvent.click(consent)
      fireEvent.change(screen.getByLabelText(question.question1), {
        target: { value: 'A fictional reading situation for editorial review.' },
      })
      fireEvent.click(researchButton)
      await waitFor(() => expect(done).toHaveBeenCalledOnce())
      expect(stores.research).toHaveBeenCalledWith(sessionId, {
        purpose: 'editorial_research',
        policyVersion: QUIZ_PRIVACY_NOTICE_VERSION,
      })
      expect(stores.feedback).toHaveBeenCalledWith(sessionId, locale, {
        feedbackType: 'current_challenge',
        text: 'A fictional reading situation for editorial review.',
      })

      const marketing = screen.getByRole('checkbox', {
        name: lead.marketingConsentLabel,
      }) as HTMLInputElement
      expect(marketing.checked).toBe(false)
      fireEvent.change(screen.getByRole('textbox', { name: lead.emailLabel }), {
        target: { value: 'reader@example.test' },
      })
      fireEvent.click(emailButton)
      await screen.findByText(lead.successMessage)
      expect(stores.linkSession).toHaveBeenCalledWith('unit-lead', sessionId)
      expect(stores.email).toHaveBeenCalledWith('reader@example.test', locale, expect.any(Object))
      expect(stores.marketing).not.toHaveBeenCalled()
    },
  )

  it('new lead consent uses the shared notice identifier owned by the action', async () => {
    await captureQuizLead({
      email: 'reader@example.test',
      locale: 'pt',
      sessionId,
      marketingConsent: true,
      website: '',
    })
    expect(stores.marketing).toHaveBeenCalledWith(
      'unit-lead',
      sessionId,
      'quiz-privacy-notice-2026-12-15-v2',
    )
  })
})
