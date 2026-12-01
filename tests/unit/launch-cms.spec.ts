import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  adminOnly,
  assignedPointIds,
  normalizeBuyingCountry,
  ownUserOrAdmin,
  publishedPickupPoints,
  safeReturnPath,
} from '@/modules/launch/cms/access'
import { isCmsConfigured, isPublicFirstRegistrationPath } from '@/modules/launch/cms/configuration'
import {
  previewOffer,
  publicAmazonUrl,
  selectBookPurchase,
  toPublicCampaign,
  toPublicPickupPoint,
  toSalesOffer,
} from '@/modules/launch/cms/public-data'
import { prepareInternationalDestinations } from '@/modules/launch/cms/settings'

const args = (user: unknown) => ({ req: { user } }) as unknown as Parameters<typeof adminOnly>[0]
const owner = { id: 'owner', role: 'admin' }
const operator = {
  id: 'operator',
  role: 'pickup_operator',
  assignedPickupPoints: ['point-a', { id: 'point-b' }],
}
const church = {
  id: 'church-id',
  externalKey: 'church-unanimis',
  name: 'Unanimis Setúbal',
  status: 'active',
}
const point = {
  id: 'point-id',
  externalKey: 'point-unanimis',
  name: 'Unanimis Setúbal',
  city: 'Setúbal',
  country: 'PT',
  addressLine1: 'Estrada da Graça, 192',
  instructions: 'Marcação após aviso',
  publicEmail: 'baxhentech@gmail.com',
  publicWhatsappUrl: 'https://wa.me/351932529986',
  status: 'active',
  church,
  internalNotes: 'private',
  stock: 900,
}
const destination = {
  id: 'market-1',
  country: 'BR',
  bookCode: 'S01',
  editionLanguage: 'pt',
  editionTitle: 'Ele tomou o meu lugar',
  url: 'https://www.amazon.com.br/dp/B0HRPJVH9S',
  verified: true,
  verifiedAt: '2026-11-23T12:00:00.000Z',
}

afterEach(() => vi.unstubAllEnvs())

describe('CMS permissions', () => {
  it('does not grant administration to operators, disabled accounts or anonymous requests', () => {
    expect(adminOnly(args(owner))).toBe(true)
    for (const user of [operator, { ...owner, disabled: true }, null, {}])
      expect(adminOnly(args(user))).toBe(false)
  })
  it('limits a user profile to its own identity', () => {
    expect(ownUserOrAdmin(args(operator))).toEqual({ id: { equals: 'operator' } })
    expect(ownUserOrAdmin(args(null))).toBe(false)
  })
  it('limits operator pickup reads to assignments rather than a client-selected point', () => {
    expect(publishedPickupPoints(args(operator))).toEqual({ id: { in: ['point-a', 'point-b'] } })
    expect(publishedPickupPoints(args({ ...operator, assignedPickupPoints: [] }))).toBe(false)
    expect(assignedPointIds({ ...operator, disabled: true })).toEqual([])
    expect(publishedPickupPoints(args(null))).not.toBe(true)
  })
  it('closes public first-user registration, including encoded variants, while keeping login routable', () => {
    for (const path of [
      '/api/cms/users/first-register',
      '/api/cms/users/first%2Dregister',
      '/api/cms/users/first%252Dregister',
    ])
      expect(isPublicFirstRegistrationPath(path)).toBe(true)
    expect(isPublicFirstRegistrationPath('/api/cms/users/login')).toBe(false)
  })
})

describe('public projection', () => {
  it('returns only published pickup information, excluding internal records and stock', () => {
    const result = toPublicPickupPoint(point)
    expect(result?.address.line1).toBe('Estrada da Graça, 192')
    expect(result).not.toHaveProperty('internalNotes')
    expect(result).not.toHaveProperty('stock')
    expect(result).not.toHaveProperty('id')
    expect(toPublicPickupPoint({ ...point, status: 'draft' })).toBeNull()
    expect(toPublicPickupPoint({ ...point, church: { ...church, status: 'suspended' } })).toBeNull()
    expect(toPublicPickupPoint({ ...point, country: 'BR' })).toBeNull()
  })
  it('does not expose unpublished campaigns or their internal data', () => {
    const campaign = {
      externalKey: 'campaign',
      slug: 'unanimis-setubal',
      church,
      status: 'active',
      publishedAt: '2026-11-23T12:00:00Z',
      internalNotes: 'private',
      pickupPoint: point,
    }
    expect(toPublicCampaign(campaign)).toEqual({
      key: 'campaign',
      slug: 'unanimis-setubal',
      churchName: 'Unanimis Setúbal',
      suggestedPickupPointKey: 'point-unanimis',
      status: 'active',
    })
    expect(toPublicCampaign({ ...campaign, publishedAt: null })).toBeNull()
    expect(toPublicCampaign({ ...campaign, status: 'draft' })).toBeNull()
  })
  it('keeps the confirmed preview closed and rejects draft settings as a paid offer', () => {
    expect(previewOffer()).toMatchObject({
      unitAmountMinor: 1000,
      status: 'draft',
      legalReady: false,
      paymentEnabled: false,
      closingAt: null,
    })
    expect(toSalesOffer({ publicationStatus: 'draft', offer: { paymentEnabled: true } })).toBeNull()
    expect(
      toSalesOffer({
        publicationStatus: 'published',
        offer: {
          externalKey: 's01',
          revision: 1,
          unitAmountMinor: 1000,
          bookTitle: 'S01',
          closesOn: '2026-12-25',
          status: 'active',
          legalReady: true,
          paymentEnabled: true,
          closingAt: '2026-12-25T20:00:00Z',
        },
      })?.paymentEnabled,
    ).toBe(false)
  })
  it('does not make the CMS available from shared Supabase credentials or a missing secret', () => {
    vi.stubEnv('PAYLOAD_DATABASE_URL', '')
    vi.stubEnv('SUPABASE_DB_URL', 'postgresql://shared.example/database')
    vi.stubEnv('PAYLOAD_SECRET', 'a'.repeat(40))
    expect(isCmsConfigured()).toBe(false)
    vi.stubEnv('PAYLOAD_DATABASE_URL', 'postgresql://development.example/database')
    expect(isCmsConfigured()).toBe(true)
    vi.stubEnv('PAYLOAD_SECRET', '')
    expect(isCmsConfigured()).toBe(false)
  })
})

describe('country, edition and campaign links', () => {
  it('does not infer the buying country from the locale or accept an external return URL', () => {
    expect(normalizeBuyingCountry(' pt ')).toBe('PT')
    expect(normalizeBuyingCountry('pt-PT')).toBeNull()
    expect(safeReturnPath('/en/livros')).toBe('/en/livros')
    for (const value of [
      'https://evil.example',
      '//evil.example',
      '/en\\evil.example',
      '/admin',
      '/en\r\nLocation:evil',
    ])
      expect(safeReturnPath(value)).toBe('/pt')
  })
  it('accepts only the explicit Amazon product host and canonical product link', () => {
    expect(publicAmazonUrl('https://www.amazon.com.br/dp/B0HRPJVH9S?tag=tracking')).toBe(
      'https://www.amazon.com.br/dp/B0HRPJVH9S',
    )
    expect(publicAmazonUrl('https://amazon.com.br.evil.example/dp/B0HRPJVH9S')).toBeNull()
    expect(publicAmazonUrl('http://www.amazon.com.br/dp/B0HRPJVH9S')).toBeNull()
  })
  it('requires a published and verified destination for the exact country and book', () => {
    const settings = { publicationStatus: 'published', internationalDestinations: [destination] }
    expect(
      selectBookPurchase(settings, { bookCode: 'S01', locale: 'en', country: 'BR' }),
    ).toMatchObject({ editionLanguage: 'pt' })
    expect(
      selectBookPurchase(settings, { bookCode: 'S01', locale: 'pt', country: 'PT' }),
    ).toBeNull()
    expect(
      selectBookPurchase(settings, { bookCode: 'B01', locale: 'pt', country: 'BR' }),
    ).toBeNull()
    expect(
      selectBookPurchase(settings, { bookCode: 'S01', locale: 'pt', country: 'FR' }),
    ).toBeNull()
    expect(
      selectBookPurchase(
        { ...settings, internationalDestinations: [{ ...destination, verified: false }] },
        { bookCode: 'S01', locale: 'pt', country: 'BR' },
      ),
    ).toBeNull()
  })
  it('requires verification again after changing a previously verified edition or destination', () => {
    const changed = prepareInternationalDestinations(
      [{ ...destination, country: 'FR', url: 'https://www.amazon.fr/dp/B0HRPJVH9S' }],
      [destination],
    )
    expect(changed[0]).toMatchObject({ verified: false, verifiedAt: null })
    expect(() =>
      prepareInternationalDestinations([destination, { ...destination, id: 'duplicate' }], []),
    ).toThrow()
  })
})
