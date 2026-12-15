import { z } from 'zod'
import { StoreError } from '../domain/errors'
export { StoreError } from '../domain/errors'
export const storeLocaleSchema = z.enum(['pt', 'en', 'es', 'fr'])
const text = (max: number) => z.string().trim().min(1).max(max)
const identifier = text(160)
const email = z
  .string()
  .trim()
  .pipe(z.email().max(254))
  .transform((value) => value.toLowerCase())
const operationId = z.uuid()
export const storeAddressSchema = z
  .object({
    recipientName: text(120).min(2),
    line1: text(200).min(3),
    line2: z.string().trim().max(200).optional(),
    postalCode: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{3}$/),
    city: text(120).min(2),
    country: z.literal('PT'),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d ()-]{6,30}$/)
      .optional(),
  })
  .strict()
export const storeQuoteSchema = z
  .object({
    lines: z
      .array(z.object({ sku: identifier, quantity: z.number().int().min(1).max(100) }).strict())
      .min(1)
      .max(20),
    country: z.literal('PT'),
    locale: storeLocaleSchema,
  })
  .strict()
  .refine((value) => new Set(value.lines.map((line) => line.sku)).size === value.lines.length, {
    path: ['lines'],
    message: 'Duplicate edition',
  })
export const storeCheckoutSchema = z
  .object({
    quoteId: z.uuid(),
    name: text(120).min(2),
    email,
    address: storeAddressSchema,
    locale: storeLocaleSchema,
    acceptedTermsVersion: identifier,
    marketingConsent: z.boolean(),
    operationId,
    website: z.string().max(200).optional(),
  })
  .strict()
export const storeRecoverySchema = z
  .object({ email, reference: text(60), locale: storeLocaleSchema })
  .strict()
export const storeTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{32,128}$/)
export const storeAudienceSchema = z
  .object({
    kind: z.enum(['amazon', 'newsletter', 'suggestion']),
    name: text(120).min(2),
    email,
    locale: storeLocaleSchema,
    marketingConsent: z.boolean(),
    operationId,
    country: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .optional(),
    sku: identifier.optional(),
    childrenCount: z.number().int().min(0).max(20).optional(),
    childrenAgeBands: z
      .array(z.enum(['0-2', '3-5', '6-8', '9-12', '13-17']))
      .max(20)
      .optional(),
    suggestionType: z.enum(['emotion', 'book', 'feedback']).optional(),
    message: z.string().trim().min(3).max(3000).optional(),
    website: z.string().max(200).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.kind === 'newsletter' && !value.marketingConsent)
      ctx.addIssue({ code: 'custom', path: ['marketingConsent'], message: 'Consent required' })
    if (value.kind === 'amazon' && (!value.country || value.country === 'PT' || !value.sku))
      ctx.addIssue({ code: 'custom', path: ['country'], message: 'International edition required' })
    if (value.kind === 'suggestion' && (!value.suggestionType || !value.message))
      ctx.addIssue({ code: 'custom', path: ['message'], message: 'Suggestion required' })
    if (value.childrenCount === 0 && value.childrenAgeBands?.length)
      ctx.addIssue({ code: 'custom', path: ['childrenAgeBands'], message: 'Inconsistent count' })
  })
export function parseStoreInput<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) errors[issue.path.join('.')] = 'invalid_input'
    throw new StoreError('invalid_input', errors)
  }
  return parsed.data
}
