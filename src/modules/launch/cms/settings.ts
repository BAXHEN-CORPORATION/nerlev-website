import type { GlobalConfig } from 'payload'
import { adminOnly, isAdminUser } from './access'
import { asRecord, publicAmazonUrl, publicWhatsappUrl } from './public-data'
import { confirmedPreviewOffer, confirmedSeller, confirmedSupport } from './seed-data'

export function prepareInternationalDestinations(
  next: unknown,
  previous: unknown,
): Record<string, unknown>[] {
  if (!Array.isArray(next)) return []
  const prior = Array.isArray(previous) ? previous.map(asRecord) : []
  const combinations = new Set<string>()
  return next.map((value) => {
    const row = { ...asRecord(value) }
    const key = `${row.bookCode}:${row.country}:${row.editionLanguage}`
    if (combinations.has(key))
      throw new Error('Existe um destino repetido para o mesmo livro, país e edição.')
    combinations.add(key)
    const old = prior.find((item) => item.id && item.id === row.id)
    const changed =
      old &&
      ['bookCode', 'country', 'editionLanguage', 'editionTitle', 'url'].some(
        (field) => old[field] !== row[field],
      )
    if (changed && old.verified === true) {
      row.verified = false
      row.verifiedAt = null
    }
    if (row.verified === true) {
      if (row.country === 'PT' || !publicAmazonUrl(row.url) || !row.editionTitle)
        throw new Error(
          'Confira o país internacional, a edição e a ligação Amazon antes de verificar o destino.',
        )
      row.verifiedAt = old?.verifiedAt || new Date().toISOString()
    } else row.verifiedAt = null
    return row
  })
}

export const LaunchSettings: GlobalConfig = {
  slug: 'launch-settings',
  dbName: 'launch',
  label: 'Lançamento e configurações',
  admin: { hidden: ({ user }) => !isAdminUser(user) },
  // Server-side public projection is explicit; the raw global is never a public API.
  access: { read: adminOnly, update: adminOnly },
  fields: [
    {
      name: 'publicationStatus',
      label: 'Publicação das configurações',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Rascunho', value: 'draft' },
        { label: 'Publicado', value: 'published' },
      ],
    },
    {
      name: 'seller',
      label: 'Vendedor',
      type: 'group',
      fields: [
        {
          name: 'brand',
          label: 'Marca empresarial',
          type: 'text',
          defaultValue: confirmedSeller.brand,
        },
        {
          name: 'legalName',
          label: 'Razão social',
          type: 'text',
          defaultValue: confirmedSeller.legalName,
        },
        {
          name: 'taxIdType',
          label: 'Tipo de identificação fiscal',
          type: 'text',
          defaultValue: confirmedSeller.taxIdType,
        },
        {
          name: 'taxId',
          label: 'Identificação fiscal',
          type: 'text',
          defaultValue: confirmedSeller.taxId,
        },
        {
          name: 'address',
          label: 'Sede e país',
          type: 'textarea',
          defaultValue: confirmedSeller.address,
        },
        {
          name: 'country',
          label: 'País da entidade',
          type: 'text',
          defaultValue: confirmedSeller.country,
        },
      ],
    },
    {
      name: 'support',
      label: 'Atendimento público',
      type: 'group',
      fields: [
        { name: 'email', type: 'email', defaultValue: confirmedSupport.email },
        {
          name: 'whatsappUrl',
          label: 'Ligação WhatsApp',
          type: 'text',
          defaultValue: confirmedSupport.whatsappUrl,
          validate: (value: unknown) =>
            !value || !!publicWhatsappUrl(value) || 'Use uma ligação https://wa.me/ válida.',
        },
      ],
    },
    {
      name: 'offer',
      label: 'Pré-venda do Natal de Davi',
      type: 'group',
      fields: [
        {
          name: 'externalKey',
          label: 'Identificador',
          type: 'text',
          defaultValue: confirmedPreviewOffer.id,
          required: true,
          admin: { readOnly: true },
        },
        {
          name: 'revision',
          label: 'Versão da oferta',
          type: 'number',
          defaultValue: 1,
          required: true,
          admin: { readOnly: true },
        },
        {
          name: 'bookTitle',
          label: 'Obra e edição física portuguesa',
          type: 'text',
          defaultValue: confirmedPreviewOffer.bookTitle,
          required: true,
        },
        {
          name: 'unitAmountMinor',
          label: 'Preço confirmado em cêntimos EUR (1000 = €10)',
          type: 'number',
          min: 1000,
          max: 1000,
          defaultValue: 1000,
          required: true,
          admin: { readOnly: true },
          validate: (value: unknown) =>
            value === 1000 ||
            'A oferta atual é de €10. Outro preço exige uma nova definição comercial e integração.',
        },
        {
          name: 'status',
          label: 'Estado da pré-venda',
          type: 'select',
          defaultValue: 'draft',
          required: true,
          options: [
            { label: 'Rascunho', value: 'draft' },
            { label: 'Ativa', value: 'active' },
            { label: 'Encerrada', value: 'closed' },
          ],
        },
        {
          name: 'closesOn',
          label: 'Data de encerramento em Europe/Lisbon',
          type: 'text',
          defaultValue: '2026-12-25',
          required: true,
        },
        { name: 'opensAt', label: 'Instante de abertura (opcional)', type: 'date' },
        {
          name: 'closingAt',
          label: 'Instante exato de encerramento',
          type: 'date',
          admin: {
            description:
              'Confirme a hora em Europe/Lisbon; a data da campanha não garante levantamento até ao Natal.',
          },
        },
        { name: 'termsVersion', label: 'Versão dos termos publicados', type: 'text' },
        { name: 'privacyVersion', label: 'Versão da privacidade publicada', type: 'text' },
        {
          name: 'legalReady',
          label: 'Condições finais, privacidade e faturação conferidas',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'paymentEnabled',
          label: 'Habilitar compra nesta oferta',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'A integração e os controles de ambiente também precisam estar prontos. Não altera pedidos existentes.',
          },
        },
      ],
    },
    {
      name: 'internationalDestinations',
      label: 'Destinos internacionais conferidos',
      type: 'array',
      fields: [
        {
          name: 'bookCode',
          label: 'Livro',
          type: 'select',
          required: true,
          defaultValue: 'S01',
          options: [
            { label: 'S01 — Natal de Davi', value: 'S01' },
            { label: 'B01 — Quando tenho medo', value: 'B01' },
          ],
        },
        {
          name: 'country',
          label: 'País de compra',
          type: 'text',
          required: true,
          validate: (value: unknown) =>
            (typeof value === 'string' && /^[A-Z]{2}$/.test(value) && value !== 'PT') ||
            'Use o código de um país diferente de Portugal.',
        },
        {
          name: 'editionLanguage',
          label: 'Idioma da edição',
          type: 'select',
          required: true,
          options: [
            { label: 'Português', value: 'pt' },
            { label: 'English', value: 'en' },
            { label: 'Español', value: 'es' },
            { label: 'Français', value: 'fr' },
          ],
        },
        { name: 'editionTitle', label: 'Título dessa edição', type: 'text', required: true },
        {
          name: 'url',
          label: 'Página Amazon da edição',
          type: 'text',
          required: true,
          validate: (value: unknown) =>
            !!publicAmazonUrl(value) || 'Use a URL HTTPS da edição na Amazon, contendo /dp/ASIN.',
        },
        {
          name: 'verified',
          label: 'Disponibilidade e edição conferidas neste país',
          type: 'checkbox',
          defaultValue: false,
        },
        { name: 'verifiedAt', label: 'Verificado em', type: 'date', admin: { readOnly: true } },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const next = data || {},
          previous = asRecord(originalDoc)
        const offer = { ...asRecord(previous.offer), ...asRecord(next.offer) }
        const seller = { ...asRecord(previous.seller), ...asRecord(next.seller) }
        const support = { ...asRecord(previous.support), ...asRecord(next.support) }
        const publication = next.publicationStatus || previous.publicationStatus
        if (
          publication === 'published' &&
          (!seller.legalName ||
            !seller.taxId ||
            !seller.address ||
            !seller.country ||
            !support.email ||
            !publicWhatsappUrl(support.whatsappUrl))
        )
          throw new Error(
            'Complete o vendedor e os contactos públicos antes de publicar as configurações.',
          )
        if (
          offer.paymentEnabled === true &&
          (publication !== 'published' ||
            offer.status !== 'active' ||
            offer.legalReady !== true ||
            !offer.termsVersion ||
            !offer.privacyVersion ||
            !offer.closingAt ||
            !Number.isFinite(Date.parse(String(offer.closingAt))))
        )
          throw new Error(
            'A cobrança exige configurações publicadas, oferta ativa, prazo exato e condições finais conferidas.',
          )
        const oldOffer = asRecord(previous.offer)
        const material = [
          'bookTitle',
          'unitAmountMinor',
          'closesOn',
          'closingAt',
          'opensAt',
          'termsVersion',
          'privacyVersion',
        ]
        if (
          Object.keys(oldOffer).length &&
          material.some((field) => oldOffer[field] !== offer[field])
        )
          offer.revision = (typeof oldOffer.revision === 'number' ? oldOffer.revision : 1) + 1
        next.offer = offer
        if (next.internationalDestinations !== undefined)
          next.internationalDestinations = prepareInternationalDestinations(
            next.internationalDestinations,
            previous.internationalDestinations,
          )
        return next
      },
    ],
  },
}
