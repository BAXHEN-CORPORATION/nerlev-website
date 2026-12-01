'use server'

import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { ActionResult, CommerceLocale, LaunchContext } from '@/modules/commerce/domain/types'
import { assertOfferPurchasable } from '@/modules/commerce/domain/rules'
import { isCheckoutConfigured } from '@/modules/commerce/infrastructure/config'
import { assertWithinRateLimit, RateLimitExceededError } from '@/shared/rate-limit'
import { normalizeBuyingCountry, safeReturnPath } from './cms/access'
import { isCmsConfigured } from './cms/configuration'
import { publicLaunchSettings, selectBookPurchase } from './cms/public-data'
import { confirmedPreviewPoint } from './cms/seed-data'
import {
  createPayloadLaunchDirectory,
  getCmsPayload,
  getPublishedLaunchSettings,
} from './infrastructure/payload-directory'

export async function setBuyingCountry(input: {
  country: string
  returnTo: string
}): Promise<void> {
  const country = normalizeBuyingCountry(input.country)
  const jar = await cookies()
  if (country)
    jar.set('nerlev_country', country, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 31536000,
    })
  else jar.delete('nerlev_country')
  redirect(safeReturnPath(input.returnTo))
}

export async function getPublicLaunchSettings() {
  return publicLaunchSettings(await getPublishedLaunchSettings())
}

export async function getPublicBookPurchase(input: {
  bookCode: 'B01' | 'S01'
  locale: CommerceLocale
  country: string | null
}) {
  return selectBookPurchase(await getPublishedLaunchSettings(), {
    ...input,
    country: normalizeBuyingCountry(input.country),
  })
}

export async function getLaunchContext(input: {
  locale: CommerceLocale
  country?: string | null
  campaignSlug?: string | null
}): Promise<LaunchContext> {
  const country = normalizeBuyingCountry(
    input.country === undefined ? (await cookies()).get('nerlev_country')?.value : input.country,
  )
  if (!country) return { kind: 'country_required', locale: input.locale, country: null }
  const directory = createPayloadLaunchDirectory()
  const campaign = input.campaignSlug ? await directory.getCampaign(input.campaignSlug) : null
  if (country !== 'PT')
    return {
      kind: 'international',
      locale: input.locale,
      country,
      campaignOrigin: campaign?.churchName || null,
      purchase: await getPublicBookPurchase({ bookCode: 'S01', locale: input.locale, country }),
    }
  const offer = await directory.getOffer()
  // A missing/failed CMS can display only the confirmed draft, never accept a purchase.
  if (!offer) throw new Error('Oferta indisponível.')
  const activePoints = await directory.listActivePickupPoints()
  const points = !isCmsConfigured() ? [structuredClone(confirmedPreviewPoint)] : activePoints
  let checkoutAvailable = false
  if (isCmsConfigured() && isCheckoutConfigured() && activePoints.length > 0) {
    try {
      assertOfferPurchasable(offer, offer.termsVersion || '', new Date())
      checkoutAvailable = true
    } catch {
      checkoutAvailable = false
    }
  }
  return {
    kind: 'portugal',
    locale: input.locale,
    country: 'PT',
    offer,
    points,
    campaign,
    checkoutAvailable,
  }
}

const localeSchema = z.enum(['pt', 'en', 'es', 'fr'])
const emailSchema = z
  .email()
  .max(254)
  .transform((value) => value.trim().toLowerCase())
const partnerSchema = z
  .object({
    locale: localeSchema,
    organisationName: z.string().trim().min(2).max(200),
    contactName: z.string().trim().min(2).max(160),
    email: emailSchema,
    phone: z.string().trim().max(60).optional(),
    city: z.string().trim().min(2).max(120),
    message: z.string().trim().min(5).max(4000),
    promote: z.boolean(),
    pickup: z.boolean(),
    website: z.string().max(200).optional(),
  })
  .refine((value) => value.promote || value.pickup, {
    path: ['promote'],
    message: 'Escolha o tipo de participação.',
  })
const helpSchema = z.object({
  locale: localeSchema,
  name: z.string().trim().max(160).optional(),
  email: emailSchema,
  reference: z.string().trim().max(120).optional(),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(5).max(4000),
  website: z.string().max(200).optional(),
})

export async function submitPartnerRequest(
  input: z.input<typeof partnerSchema>,
): Promise<ActionResult<{ reference: string }>> {
  const parsed = partnerSchema.safeParse(input)
  if (!parsed.success || parsed.data.website) return { ok: false, code: 'invalid_input' }
  if (!isCmsConfigured() || !(await getPublicLaunchSettings()).acceptsPublicRequests)
    return { ok: false, code: 'unavailable' }
  try {
    await assertWithinRateLimit('launch_partner', { limit: 5, windowSeconds: 3600 })
    const payload = await getCmsPayload()
    if (!payload) return { ok: false, code: 'unavailable' }
    const reference = `PAR-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`
    const { website: _website, ...data } = parsed.data
    void _website
    await payload.create({
      collection: 'partner-requests',
      data: { ...data, reference, status: 'new' },
      overrideAccess: true,
    })
    return { ok: true, data: { reference } }
  } catch (error) {
    return {
      ok: false,
      code: error instanceof RateLimitExceededError ? 'rate_limited' : 'unavailable',
    }
  }
}

export async function submitHelpRequest(
  input: z.input<typeof helpSchema>,
): Promise<ActionResult<{ reference: string }>> {
  const parsed = helpSchema.safeParse(input)
  if (!parsed.success || parsed.data.website) return { ok: false, code: 'invalid_input' }
  if (!isCmsConfigured() || !(await getPublicLaunchSettings()).acceptsPublicRequests)
    return { ok: false, code: 'unavailable' }
  try {
    await assertWithinRateLimit('launch_help', { limit: 5, windowSeconds: 3600 })
    const payload = await getCmsPayload()
    if (!payload) return { ok: false, code: 'unavailable' }
    const reference = `AJU-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`
    const { website: _website, reference: customerReference, ...data } = parsed.data
    void _website
    await payload.create({
      collection: 'support-requests',
      data: { ...data, customerReference, reference, status: 'new' },
      overrideAccess: true,
    })
    return { ok: true, data: { reference } }
  } catch (error) {
    return {
      ok: false,
      code: error instanceof RateLimitExceededError ? 'rate_limited' : 'unavailable',
    }
  }
}
