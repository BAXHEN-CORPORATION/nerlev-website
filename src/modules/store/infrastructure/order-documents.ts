import { createHash } from 'node:crypto'
import type { StoreOrder } from '../domain/types'

/** Resend accepts base64 file contents. Never substitute the current site's legal text. */
export function createOrderDocumentAttachments(
  order: StoreOrder,
): { filename: string; content: string; contentType: string }[] {
  const documents = order.quote.legalDocuments
  if (!documents?.length) return [] // Older orders retain their historical information.
  if (documents.length !== 3 || new Set(documents.map((doc) => doc.kind)).size !== 3)
    throw new Error('Invalid order document snapshot')
  return documents.map((doc) => {
    const expectedVersion =
      doc.kind === 'privacy' ? order.quote.privacyVersion : order.quote.termsVersion
    if (
      !['terms', 'privacy', 'withdrawal'].includes(doc.kind) ||
      doc.locale !== order.locale ||
      doc.version !== expectedVersion ||
      typeof doc.text !== 'string' ||
      Buffer.byteLength(doc.text, 'utf8') > 200000 ||
      createHash('sha256').update(doc.text, 'utf8').digest('hex') !== doc.sha256
    )
      throw new Error('Invalid order document snapshot')
    const version = doc.version.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 100)
    return {
      filename: `nerlev-${doc.kind}-${doc.locale}-${version}.txt`,
      content: Buffer.from(doc.text, 'utf8').toString('base64'),
      contentType: 'text/plain; charset=utf-8',
    }
  })
}
