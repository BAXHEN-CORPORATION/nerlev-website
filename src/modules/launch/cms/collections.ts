import { randomUUID } from 'node:crypto'
import type { CollectionBeforeChangeHook, CollectionConfig, Field } from 'payload'
import {
  adminField,
  adminOnly,
  assignedPointIds,
  isAdminUser,
  noAccess,
  ownUserOrAdmin,
  publishedCampaigns,
  publishedChurches,
  publishedPickupPoints,
  relationshipId,
  slugify,
} from './access'
import { asRecord, publicWhatsappUrl } from './public-data'
import { confirmedSupport } from './seed-data'

const privateAccess = { read: adminField, create: adminField, update: adminField }
const stateField = (): Field => ({
  name: 'status',
  label: 'Estado',
  type: 'select',
  required: true,
  defaultValue: 'draft',
  options: [
    { label: 'Rascunho', value: 'draft' },
    { label: 'Ativo', value: 'active' },
    { label: 'Suspenso', value: 'suspended' },
    { label: 'Arquivado', value: 'archived' },
  ],
})
const identityFields = (prefix: string): Field[] => [
  {
    name: 'externalKey',
    label: 'Identificador estável',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    defaultValue: () => `${prefix}-${randomUUID()}`,
    admin: { readOnly: true },
  },
  { name: 'name', label: 'Nome público', type: 'text', required: true },
]
const privateNotes: Field = {
  name: 'internalNotes',
  label: 'Notas internas',
  type: 'textarea',
  access: privateAccess,
}
const metadataFields: Field[] = [
  {
    name: 'country',
    label: 'País (código de duas letras)',
    type: 'text',
    defaultValue: 'PT',
    validate: (value: unknown) =>
      !value || (typeof value === 'string' && /^[A-Z]{2}$/.test(value)) || 'Use um código como PT.',
  },
  { name: 'city', label: 'Localidade', type: 'text' },
]

const maintainPublishedSlug: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (!data.slug && data.name) data.slug = slugify(String(data.name))
  if (originalDoc?.publishedAt && data.slug && data.slug !== originalDoc.slug)
    throw new Error('O slug publicado é estável. Prepare um redirecionamento antes de o alterar.')
  return data
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilizador', plural: 'Responsáveis' },
  auth: {
    tokenExpiration: 7200,
    maxLoginAttempts: 5,
    lockTime: 900000,
    useSessions: true,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role', 'disabled'],
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: {
    admin: ({ req }) => isAdminUser(req.user),
    create: adminOnly,
    read: ownUserOrAdmin,
    update: adminOnly,
    delete: noAccess,
  },
  fields: [
    {
      name: 'role',
      label: 'Perfil',
      type: 'select',
      required: true,
      defaultValue: 'pickup_operator',
      options: [
        { label: 'Administrador NerLev', value: 'admin' },
        { label: 'Responsável por ponto', value: 'pickup_operator' },
      ],
      access: { create: adminField, update: adminField },
    },
    {
      name: 'assignedPickupPoints',
      label: 'Pontos autorizados',
      type: 'relationship',
      relationTo: 'pickup-points',
      hasMany: true,
      access: { create: adminField, update: adminField },
    },
    {
      name: 'disabled',
      label: 'Acesso suspenso',
      type: 'checkbox',
      defaultValue: false,
      access: { create: adminField, update: adminField },
    },
  ],
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (user.disabled || !['admin', 'pickup_operator'].includes(String(user.role)))
          throw new Error('Conta indisponível.')
        return user
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const merged = { ...originalDoc, ...data }
        if (
          merged.role === 'pickup_operator' &&
          !merged.disabled &&
          assignedPointIds({ ...merged, id: merged.id || 'new' }).length === 0
        )
          throw new Error('Atribua pelo menos um ponto ao responsável, ou suspenda o acesso.')
        if (originalDoc?.role === 'admin' && (merged.role !== 'admin' || merged.disabled)) {
          const remaining = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
            where: {
              and: [
                { id: { not_equals: originalDoc.id } },
                { role: { equals: 'admin' } },
                { disabled: { not_equals: true } },
              ],
            },
            req,
          })
          if (!remaining.totalDocs) throw new Error('É necessário manter um administrador ativo.')
        }
        return data
      },
    ],
  },
}

export const Churches: CollectionConfig = {
  slug: 'churches',
  labels: { singular: 'Igreja', plural: 'Igrejas' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'city', 'status'],
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: { create: adminOnly, read: publishedChurches, update: adminOnly, delete: noAccess },
  fields: [
    ...identityFields('church'),
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      required: true,
      unique: true,
      validate: (value: unknown) =>
        (typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
        'Use letras minúsculas, números e hífens.',
    },
    ...metadataFields,
    {
      name: 'promotesCampaign',
      label: 'Divulga a campanha',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'providesPickup',
      label: 'Pode ser ponto de levantamento',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'participationConfirmed',
      label: 'Participação combinada e confirmada',
      type: 'checkbox',
      defaultValue: false,
      access: privateAccess,
    },
    {
      name: 'privateContact',
      label: 'Contacto interno autorizado',
      type: 'text',
      access: privateAccess,
    },
    { name: 'publishedAt', type: 'date', access: privateAccess, admin: { readOnly: true } },
    stateField(),
    privateNotes,
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.name) data.slug = slugify(String(data.name))
        return data
      },
    ],
    beforeChange: [
      maintainPublishedSlug,
      ({ data, originalDoc }) => {
        const merged = { ...originalDoc, ...data }
        if (merged.status === 'active') {
          if (
            !merged.participationConfirmed ||
            !merged.city ||
            !merged.country ||
            (!merged.promotesCampaign && !merged.providesPickup)
          )
            throw new Error(
              'Confirme participação, localidade, país e o papel da igreja antes de ativar.',
            )
          if (merged.providesPickup && merged.country !== 'PT')
            throw new Error('O levantamento está disponível apenas em Portugal.')
          if (!merged.publishedAt) data.publishedAt = new Date().toISOString()
        }
        return data
      },
    ],
  },
}

export const PickupPoints: CollectionConfig = {
  slug: 'pickup-points',
  labels: { singular: 'Ponto de levantamento', plural: 'Pontos de levantamento' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'city', 'status'],
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: { create: adminOnly, read: publishedPickupPoints, update: adminOnly, delete: noAccess },
  fields: [
    ...identityFields('pickup'),
    {
      name: 'church',
      label: 'Igreja',
      type: 'relationship',
      relationTo: 'churches',
      required: true,
    },
    ...metadataFields,
    { name: 'addressLine1', label: 'Rua e número', type: 'text' },
    { name: 'addressLine2', label: 'Complemento', type: 'text' },
    { name: 'postalCode', label: 'Código postal confirmado', type: 'text' },
    {
      name: 'addressConfirmed',
      label: 'Endereço combinado e confirmado',
      type: 'checkbox',
      defaultValue: false,
      access: privateAccess,
    },
    { name: 'instructions', label: 'Instruções públicas', type: 'textarea' },
    {
      name: 'appointmentMode',
      label: 'Agendamento',
      type: 'select',
      required: true,
      defaultValue: 'after_ready_notice',
      options: [{ label: 'Marcação após aviso de disponibilidade', value: 'after_ready_notice' }],
    },
    {
      name: 'publicEmail',
      label: 'Email público',
      type: 'email',
      defaultValue: confirmedSupport.email,
    },
    {
      name: 'publicWhatsappUrl',
      label: 'Ligação pública WhatsApp',
      type: 'text',
      defaultValue: confirmedSupport.whatsappUrl,
      validate: (value: unknown) =>
        !value || !!publicWhatsappUrl(value) || 'Use https://wa.me/ com o número internacional.',
    },
    stateField(),
    privateNotes,
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const merged = { ...originalDoc, ...data }
        if (merged.status !== 'active') return data
        if (
          merged.country !== 'PT' ||
          !merged.city ||
          !merged.addressLine1 ||
          !merged.addressConfirmed ||
          !merged.instructions ||
          !merged.publicEmail ||
          !publicWhatsappUrl(merged.publicWhatsappUrl)
        )
          throw new Error(
            'Complete e confirme o endereço, as instruções e os contactos de levantamento em Portugal.',
          )
        const churchId = relationshipId(merged.church)
        if (!churchId) throw new Error('Escolha a igreja do ponto.')
        const church = asRecord(
          await req.payload.findByID({
            collection: 'churches',
            id: churchId,
            depth: 0,
            overrideAccess: false,
            user: req.user,
            req,
          }),
        )
        if (
          church.status !== 'active' ||
          church.providesPickup !== true ||
          church.participationConfirmed !== true
        )
          throw new Error('Ative e confirme a igreja como participante de levantamento primeiro.')
        return data
      },
    ],
  },
}

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  labels: { singular: 'Campanha', plural: 'Campanhas' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'status'],
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: { create: adminOnly, read: publishedCampaigns, update: adminOnly, delete: noAccess },
  fields: [
    ...identityFields('campaign'),
    { name: 'slug', label: 'Slug da ligação pública', type: 'text', required: true, unique: true },
    {
      name: 'share',
      type: 'ui',
      admin: { components: { Field: '/modules/launch/cms/CampaignShareField#CampaignShareField' } },
    },
    {
      name: 'church',
      label: 'Igreja de origem',
      type: 'relationship',
      relationTo: 'churches',
      required: true,
    },
    {
      name: 'pickupPoint',
      label: 'Ponto sugerido (opcional)',
      type: 'relationship',
      relationTo: 'pickup-points',
    },
    {
      name: 'bookCode',
      label: 'Livro',
      type: 'select',
      required: true,
      defaultValue: 'S01',
      options: [{ label: 'Natal de Davi — S01', value: 'S01' }],
    },
    {
      name: 'editionLanguage',
      label: 'Edição',
      type: 'select',
      required: true,
      defaultValue: 'pt',
      options: [{ label: 'Português', value: 'pt' }],
    },
    {
      name: 'status',
      label: 'Estado',
      type: 'select',
      defaultValue: 'draft',
      required: true,
      options: [
        { label: 'Rascunho', value: 'draft' },
        { label: 'Ativa', value: 'active' },
        { label: 'Encerrada', value: 'closed' },
        { label: 'Suspensa', value: 'suspended' },
        { label: 'Arquivada', value: 'archived' },
      ],
    },
    { name: 'publishedAt', type: 'date', admin: { readOnly: true } },
    privateNotes,
  ],
  hooks: {
    beforeChange: [
      maintainPublishedSlug,
      async ({ data, originalDoc, req }) => {
        const merged = { ...originalDoc, ...data }
        if (merged.status !== 'active') return data
        const churchId = relationshipId(merged.church)
        if (!churchId) throw new Error('Escolha a igreja de origem.')
        const church = asRecord(
          await req.payload.findByID({
            collection: 'churches',
            id: churchId,
            depth: 0,
            overrideAccess: false,
            user: req.user,
            req,
          }),
        )
        if (church.status !== 'active' || church.promotesCampaign !== true)
          throw new Error('A igreja precisa estar ativa para divulgação.')
        const pointId = relationshipId(merged.pickupPoint)
        if (pointId) {
          const point = asRecord(
            await req.payload.findByID({
              collection: 'pickup-points',
              id: pointId,
              depth: 0,
              overrideAccess: false,
              user: req.user,
              req,
            }),
          )
          if (point.status !== 'active' || point.country !== 'PT')
            throw new Error('O ponto sugerido precisa estar ativo em Portugal.')
        }
        if (!merged.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
  },
}

const requestAccess = { create: noAccess, read: adminOnly, update: adminOnly, delete: adminOnly }
export const PartnerRequests: CollectionConfig = {
  slug: 'partner-requests',
  labels: { singular: 'Pedido de parceria', plural: 'Pedidos de parceria' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'organisationName', 'status', 'createdAt'],
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: requestAccess,
  fields: [
    {
      name: 'reference',
      label: 'Referência',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true },
    },
    { name: 'organisationName', label: 'Igreja ou instituição', type: 'text', required: true },
    { name: 'contactName', label: 'Contacto', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', label: 'Telefone', type: 'text' },
    { name: 'city', label: 'Localidade', type: 'text', required: true },
    {
      name: 'locale',
      label: 'Idioma',
      type: 'select',
      options: ['pt', 'en', 'es', 'fr'],
      required: true,
    },
    { name: 'promote', label: 'Quer divulgar', type: 'checkbox', defaultValue: false },
    { name: 'pickup', label: 'Pede ser ponto', type: 'checkbox', defaultValue: false },
    { name: 'message', label: 'Mensagem', type: 'textarea', required: true },
    {
      name: 'status',
      label: 'Estado',
      type: 'select',
      options: ['new', 'reviewing', 'contacted', 'closed'],
      defaultValue: 'new',
      required: true,
    },
    privateNotes,
  ],
}

export const SupportRequests: CollectionConfig = {
  slug: 'support-requests',
  labels: { singular: 'Mensagem de ajuda', plural: 'Ajuda e contacto' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'subject', 'status', 'createdAt'],
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: requestAccess,
  fields: [
    {
      name: 'reference',
      label: 'Referência',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true },
    },
    { name: 'name', label: 'Nome', type: 'text' },
    { name: 'email', type: 'email', required: true },
    { name: 'customerReference', label: 'Referência indicada', type: 'text' },
    {
      name: 'locale',
      label: 'Idioma',
      type: 'select',
      options: ['pt', 'en', 'es', 'fr'],
      required: true,
    },
    { name: 'subject', label: 'Assunto', type: 'text', required: true },
    { name: 'message', label: 'Mensagem', type: 'textarea', required: true },
    {
      name: 'status',
      label: 'Estado',
      type: 'select',
      options: ['new', 'reviewing', 'replied', 'closed'],
      defaultValue: 'new',
      required: true,
    },
    privateNotes,
  ],
}

export const launchCollections = [
  Users,
  Churches,
  PickupPoints,
  Campaigns,
  PartnerRequests,
  SupportRequests,
]
