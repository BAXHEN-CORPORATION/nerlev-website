import { createHash } from 'node:crypto'
import { legalDraftText, legalDraftReferences } from '@/modules/launch/content/legal-draft'
import { publicSite } from '@/modules/launch/content/site'
import type { StoreContractDocument, StoreLocale } from '../domain/types'
import { withdrawalForm } from './withdrawal-form'

/** Snapshot at quote creation, never reconstructed from mutable pages by the email worker. */
export function buildStoreContractDocuments(
  locale: StoreLocale,
  termsVersion: string,
  privacyVersion: string,
): StoreContractDocument[] {
  if (!termsVersion.trim() || !privacyVersion.trim()) throw new Error('Missing document version')
  const c = legalDraftText[locale]
  const titles = {
    pt: ['Termos e condições', 'Privacidade'],
    en: ['Terms and conditions', 'Privacy'],
    es: ['Términos y condiciones', 'Privacidad'],
    fr: ['Conditions générales', 'Confidentialité'],
  }[locale]
  const labels = {
    pt: ['Versão', 'Idioma'],
    en: ['Version', 'Language'],
    es: ['Versión', 'Idioma'],
    fr: ['Version', 'Langue'],
  }[locale]
  const documents: StoreContractDocument[] = (['terms', 'privacy'] as const).map((kind, index) => {
    const version = kind === 'terms' ? termsVersion : privacyVersion
    const references = legalDraftReferences(locale, kind)
    const text = [
      `${titles[index]} — NerLev`,
      `${labels[0]}: ${version}`,
      `${labels[1]}: ${locale}`,
      `${publicSite.legalName} — ${publicSite.taxId}`,
      publicSite.address,
      `${publicSite.email} · ${publicSite.whatsapp}`,
      '',
      kind === 'terms' ? c.termsLead : c.privacyLead,
      c.legalPending,
      '',
      ...c[kind].flatMap(([heading, body]) => [heading, body, '']),
      references.heading,
      ...references.links.map((link) => `${link.label}: ${link.href}`),
    ].join('\n')
    return {
      kind,
      locale,
      version,
      title: titles[index]!,
      text,
      sha256: createHash('sha256').update(text, 'utf8').digest('hex'),
    }
  })
  const form = withdrawalForm(locale)
  documents.push({
    kind: 'withdrawal',
    locale,
    version: termsVersion,
    ...form,
    sha256: createHash('sha256').update(form.text, 'utf8').digest('hex'),
  })
  return documents
}
