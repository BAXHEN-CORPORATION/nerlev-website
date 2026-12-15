import { z } from 'zod'
import { storeAddressSchema, storeLocaleSchema } from './application/schemas'

const money = z.number().int().min(0).max(10000000)
const positive = z.number().int().min(1)
const optionalDate = z.string().datetime({ offset: true }).nullable()
export const adminProductSchema = z
  .object({
    sku: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,63}$/),
    bookCode: z.string().regex(/^[A-Z]\d{2,4}$/),
    slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
    title: z.string().trim().min(2).max(240),
    subtitle: z.string().trim().max(240),
    editionLanguage: storeLocaleSchema,
    coverSrc: z
      .string()
      .regex(/^\/(?!\/)[^\s\\?#]+$/)
      .max(300),
    unitAmountMinor: positive.max(1000000),
    currency: z.literal('EUR'),
    saleKind: z.enum(['stock', 'preorder']),
    status: z.enum(['draft', 'active', 'paused']),
    listed: z.boolean(),
    domesticEnabled: z.boolean().optional(),
    revision: positive,
    weightGrams: positive.max(1950).nullable(),
    inventoryConfirmed: z.boolean(),
    availableQuantity: money,
    dispatchBusinessDays: positive.max(30),
    preorderReleaseAt: optionalDate,
    preorderGroup: z.string().trim().min(1).max(100).nullable(),
  })
  .strict()
  .refine((p) => p.saleKind !== 'preorder' || !!p.preorderGroup, {
    path: ['preorderGroup'],
    message: 'A print batch group is required.',
  })
export const adminPolicySchema = z
  .object({
    revision: positive,
    publicationStatus: z.enum(['draft', 'published']),
    checkoutEnabled: z.boolean(),
    legalReady: z.boolean(),
    termsVersion: z.string().trim().min(1).max(120).nullable(),
    privacyVersion: z.string().trim().min(1).max(120).nullable(),
    acceptsAudience: z.boolean(),
    senderAddress: storeAddressSchema.nullable(),
    shipping: z
      .object({
        confirmed: z.boolean(),
        tariffCode: z.literal('ctt-editorial-livros-2026'),
        tariffValidUntil: z.string().regex(/^2026-\d{2}-\d{2}$/),
        packagingCostMinor: money.max(10000),
        packagingWeightGrams: positive.max(1999).nullable(),
        maxBooksPerParcel: positive.max(100).nullable(),
        maxParcelWeightGrams: z.literal(2000),
        marginMinor: z.literal(200),
        freeShippingThresholdMinor: z.literal(4000),
        registered: z.boolean(),
        registeredSupplementMinor: money.max(10000),
      })
      .strict(),
  })
  .strict()
export const adminInventorySchema = z
  .object({
    sku: z.string().min(1).max(64),
    delta: z.number().int().min(-100000).max(100000),
    reason: z.string().trim().min(5).max(500),
    operationId: z.uuid(),
  })
  .strict()
  .refine((p) => p.delta !== 0, { path: ['delta'], message: 'Use a nonzero movement.' })
export const adminShipmentSchema = z
  .object({ shipmentId: z.uuid(), operationId: z.uuid() })
  .strict()
export const adminDispatchSchema = adminShipmentSchema
  .extend({
    trackingCode: z.string().trim().max(120).nullable().optional(),
    trackingUrl: z.url().max(1000).nullable().optional(),
    actualPostageMinor: money,
    actualPackagingMinor: money,
  })
  .strict()
  .refine(
    (p) => {
      if (!p.trackingUrl) return true
      try {
        const u = new URL(p.trackingUrl)
        return u.protocol === 'https:' && !u.username && !u.password && !u.port
      } catch {
        return false
      }
    },
    { path: ['trackingUrl'], message: 'Use a public HTTPS carrier link.' },
  )
export const adminAmazonSchema = z
  .object({
    id: z.string().min(1).max(160),
    sku: z.string().min(1).max(64),
    country: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .refine((value) => value !== 'PT'),
    url: z.url().max(1000),
    editionTitle: z.string().trim().min(2).max(240),
    verified: z.boolean(),
  })
  .strict()
export const adminNewsletterSchema = z
  .object({
    subject: z.string().trim().min(3).max(160),
    message: z.string().trim().min(10).max(10000),
    locale: storeLocaleSchema,
    operationId: z.uuid(),
  })
  .strict()
