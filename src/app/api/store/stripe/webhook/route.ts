import { createStoreServices } from '@/modules/store/infrastructure/services'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  const signature = request.headers.get('stripe-signature')
  if (!signature) return Response.json({ error: 'invalid_signature' }, { status: 400, headers })
  if (Number(request.headers.get('content-length') ?? '0') > 1048576)
    return Response.json({ error: 'payload_too_large' }, { status: 413, headers })
  let services
  try {
    services = createStoreServices()
  } catch {
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503, headers })
  }
  if (!services.gateway)
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503, headers })
  const chunks: Uint8Array[] = []
  let bytes = 0
  const reader = request.body?.getReader()
  try {
    if (reader) {
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) break
        bytes += chunk.value.byteLength
        if (bytes > 1048576) {
          await reader.cancel()
          return Response.json({ error: 'payload_too_large' }, { status: 413, headers })
        }
        chunks.push(chunk.value)
      }
    }
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400, headers })
  } finally {
    reader?.releaseLock()
  }
  const body = Buffer.concat(chunks).toString('utf8')
  let event
  try {
    event = services.gateway.verifyEvent(body, signature)
  } catch {
    return Response.json({ error: 'invalid_signature' }, { status: 400, headers })
  }
  try {
    await services.repository.receiveEvent(event)
    return Response.json({ received: true }, { headers })
  } catch {
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503, headers })
  }
}
