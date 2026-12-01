import { z } from 'zod'

export const localeSchema = z.enum(['pt', 'en', 'es', 'fr'])
const common = {
  email: z.email().max(254),
  locale: localeSchema,
  marketingConsent: z.boolean(),
  operationId: z.uuid(),
  website: z.string().max(200).optional(),
}
const key = z.string().min(1).max(160)
export const interestSchema = z.discriminatedUnion('kind', [
  z
    .object({
      ...common,
      kind: z.literal('portugal_interest'),
      country: z.literal('PT'),
      name: z.string().trim().max(120).optional(),
      quantity: z.number().int().min(1).max(1000),
      preferredPickupPointKey: key.optional(),
      requestedChurch: z.string().trim().max(200).optional(),
      campaignKey: key.optional(),
    })
    .strict(),
  z
    .object({
      ...common,
      kind: z.literal('country_news'),
      country: z
        .string()
        .regex(/^[A-Z]{2}$/)
        .refine((value) => value !== 'PT'),
    })
    .strict(),
])
export const checkoutSchema = z
  .object({
    ...common,
    offerId: key,
    quantity: z.number().int().min(1).max(1000),
    pickupPointKey: key,
    collectorName: z.string().trim().min(2).max(120),
    country: z.literal('PT'),
    acceptedTermsVersion: key,
    campaignKey: key.optional(),
    interestAccessToken: z
      .string()
      .regex(/^[A-Za-z0-9_-]{32,128}$/)
      .optional(),
  })
  .strict()
export const recoverySchema = z
  .object({
    email: z.email().max(254),
    reference: z.string().trim().min(5).max(60),
    locale: localeSchema,
  })
  .strict()
export const lookupSchema = z.object({ code: z.string().trim().min(8).max(80) }).strict()
export const deliverySchema = lookupSchema.extend({ operationId: z.uuid() }).strict()
