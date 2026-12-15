import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { buildStoreContractDocuments } from '@/modules/store/content/contract-documents'
import { withdrawalForm } from '@/modules/store/content/withdrawal-form'
import { createOrderDocumentAttachments } from '@/modules/store/infrastructure/order-documents'
import type { StoreLocale, StoreOrder } from '@/modules/store/domain/types'
import { legalDraftText } from '@/modules/launch/content/legal-draft'

const orderWith = (documents = buildStoreContractDocuments('pt', 'terms-qa', 'privacy-qa')) =>
  ({
    locale: 'pt',
    quote: { termsVersion: 'terms-qa', privacyVersion: 'privacy-qa', legalDocuments: documents },
  }) as StoreOrder

describe('durable store documents', () => {
  it.each<StoreLocale>(['pt', 'en', 'es', 'fr'])(
    'captures all three complete UTF-8 documents in %s',
    (locale) => {
      const docs = buildStoreContractDocuments(locale, 'terms-qa', 'privacy-qa')
      expect(docs.map((doc) => doc.kind)).toEqual(['terms', 'privacy', 'withdrawal'])
      for (const doc of docs) {
        expect(doc.locale).toBe(locale)
        expect(doc.sha256).toBe(createHash('sha256').update(doc.text, 'utf8').digest('hex'))
        expect(doc.text).toContain('baxhentech@gmail.com')
        expect(doc.text).toContain('LEONARDO REBOUCAS BATISTA & CIA LTDA')
      }
      expect(docs[0]!.text).toContain(legalDraftText[locale].terms[0]![1])
      expect(docs[1]!.text).toContain(legalDraftText[locale].privacy[0]![1])
      expect(docs[2]!.text).toBe(withdrawalForm(locale).text)
    },
  )

  it('emails the accepted snapshot after current website copy changes', () => {
    const order = orderWith()
    const accepted = order.quote.legalDocuments!.map((doc) => doc.text)
    const section = legalDraftText.pt.terms[0]!
    const previous = section[1]
    try {
      section[1] = 'A later website revision must never replace accepted information.'
      const attachments = createOrderDocumentAttachments(order)
      expect(
        attachments.map((file) => Buffer.from(file.content, 'base64').toString('utf8')),
      ).toEqual(accepted)
      expect(attachments[0]!.contentType).toContain('text/plain')
      expect(attachments[0]!.filename).toContain('terms-qa')
    } finally {
      section[1] = previous
    }
  })

  it('fails closed on corruption, a mismatched version or missing document', () => {
    const corrupt = orderWith()
    corrupt.quote.legalDocuments![0]!.text += 'corruption'
    expect(() => createOrderDocumentAttachments(corrupt)).toThrow('Invalid order document snapshot')
    const version = orderWith()
    version.quote.termsVersion = 'new-version'
    expect(() => createOrderDocumentAttachments(version)).toThrow('Invalid order document snapshot')
    const incomplete = orderWith()
    incomplete.quote.legalDocuments!.pop()
    expect(() => createOrderDocumentAttachments(incomplete)).toThrow(
      'Invalid order document snapshot',
    )
  })

  it('does not retrofit current legal text onto legacy orders', () => {
    const legacy = orderWith()
    delete legacy.quote.legalDocuments
    expect(createOrderDocumentAttachments(legacy)).toEqual([])
  })

  it('requires explicit nonempty policy versions', () => {
    expect(() => buildStoreContractDocuments('pt', '', 'privacy')).toThrow(
      'Missing document version',
    )
    expect(() => buildStoreContractDocuments('pt', 'terms', ' ')).toThrow(
      'Missing document version',
    )
  })
})
