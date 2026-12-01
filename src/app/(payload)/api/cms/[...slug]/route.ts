import config from '@payload-config'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes'
import { isCmsConfigured, isPublicFirstRegistrationPath } from '@/modules/launch/cms/configuration'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
type Handler = ReturnType<typeof REST_GET>

function guarded(handler: Handler): Handler {
  return async (request, context) => {
    if (isPublicFirstRegistrationPath(new URL(request.url).pathname))
      return Response.json({ error: 'Not found' }, { status: 404 })
    if (!isCmsConfigured())
      return Response.json(
        { error: 'Gestão indisponível.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      )
    try {
      return await handler(request, context)
    } catch {
      return Response.json(
        { error: 'Gestão temporariamente indisponível.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      )
    }
  }
}

export const GET = guarded(REST_GET(config))
export const POST = guarded(REST_POST(config))
export const PATCH = guarded(REST_PATCH(config))
export const PUT = guarded(REST_PUT(config))
export const DELETE = guarded(REST_DELETE(config))
export const OPTIONS = guarded(REST_OPTIONS(config))
