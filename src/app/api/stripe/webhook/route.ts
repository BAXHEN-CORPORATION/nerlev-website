import { createCommerceServices } from '@/modules/commerce/infrastructure/services'

export const runtime = 'nodejs'
export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature')
  if (!signature) return Response.json({ error: 'invalid_signature' }, { status: 400 })
  if (Number(request.headers.get('content-length') ?? '0') > 1048576)
    return Response.json({ error: 'payload_too_large' }, { status: 413 })
  let services
  try {
    services = createCommerceServices()
  } catch {
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  }
  if (!services.gateway) return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  const body = await request.text()
  if (body.length > 1048576) return Response.json({ error: 'payload_too_large' }, { status: 413 })
  let event
  try {
    event = services.gateway.verifyEvent(body, signature)
  } catch {
    return Response.json({ error: 'invalid_signature' }, { status: 400 })
  }
  try {
    await services.repository.receiveStripeEvent(event)
    return Response.json({ received: true })
  } catch {
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  }
}
