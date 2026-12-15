import { NextResponse } from 'next/server'
import { legacyPurchaseEntry } from '@/modules/catalog/application/purchase-entry'
import { isValidLocale } from '@/lib/i18n/routing'

// Compatibility only: the new purchase page captures the request before Amazon access.
// Reading this old URL neither records a lead/click nor forwards query data externally.
export async function GET(request: Request, context: RouteContext<'/r/[book]/amazon'>) {
  const { book: bookParam } = await context.params
  const lang = new URL(request.url).searchParams.get('lang')
  const locale = lang && isValidLocale(lang) ? lang : 'pt'
  const path = legacyPurchaseEntry(bookParam, locale)
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }
  if (!path) return NextResponse.json({ error: 'Book not found' }, { status: 404, headers })
  const response = NextResponse.redirect(new URL(path, request.url), 302)
  for (const [key, value] of Object.entries(headers)) response.headers.set(key, value)
  return response
}
