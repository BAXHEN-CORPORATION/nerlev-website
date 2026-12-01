import { timingSafeEqual } from 'node:crypto'
import { processCommerceJobs } from '@/modules/commerce/infrastructure/jobs'
import { createCommerceServices } from '@/modules/commerce/infrastructure/services'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  const secret = process.env.NERLEV_MAINTENANCE_SECRET
  if (!secret || secret.length < 32)
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503, headers })
  const actual = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
    return Response.json({ error: 'unauthorized' }, { status: 401, headers })
  try {
    const result = await processCommerceJobs(createCommerceServices(), 3)
    return Response.json(result, { headers })
  } catch {
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503, headers })
  }
}
