import 'server-only'
import { Resend } from 'resend'
import type { CommerceServices } from '../application/ports'
import type { OutboxMessage } from '../domain/types'
import { syncPayment } from '../application/use-cases'
import { canDisplayPickupCode, CommerceError } from '../domain/rules'

const copy = {
  pt: {
    interest: 'Recebemos o seu interesse',
    confirmed: 'Pedido confirmado',
    ready: 'Pedido pronto para levantamento',
    access: 'Acesso ao seu pedido',
    changed: 'Ponto de levantamento atualizado',
    reference: 'Referência',
    link: 'Acompanhar pedido',
    appointment:
      'Após o aviso de disponibilidade, combine o horário por email ou WhatsApp. Apresente o código apenas no ponto escolhido.',
    noPurchase: 'Este registo é gratuito, não é uma compra e não garante exemplar ou data.',
    code: 'Código de levantamento',
  },
  en: {
    interest: 'We received your interest',
    confirmed: 'Order confirmed',
    ready: 'Your order is ready to collect',
    access: 'Access your order',
    changed: 'Collection point updated',
    reference: 'Reference',
    link: 'Track order',
    appointment:
      'After the ready notice, arrange collection by email or WhatsApp. Present the code only at the selected point.',
    noPurchase: 'This free registration is not a purchase and does not guarantee a copy or date.',
    code: 'Collection code',
  },
  es: {
    interest: 'Hemos recibido tu interés',
    confirmed: 'Pedido confirmado',
    ready: 'Pedido listo para recoger',
    access: 'Acceso a tu pedido',
    changed: 'Punto de recogida actualizado',
    reference: 'Referencia',
    link: 'Seguir pedido',
    appointment:
      'Tras el aviso de disponibilidad, acuerda el horario por email o WhatsApp. Presenta el código solo en el punto elegido.',
    noPurchase: 'Este registro gratuito no es una compra y no garantiza ejemplar ni fecha.',
    code: 'Código de recogida',
  },
  fr: {
    interest: 'Nous avons reçu votre intérêt',
    confirmed: 'Commande confirmée',
    ready: 'Commande prête à retirer',
    access: 'Accès à votre commande',
    changed: 'Point de retrait modifié',
    reference: 'Référence',
    link: 'Suivre la commande',
    appointment:
      'Après l’avis de disponibilité, convenez d’un horaire par email ou WhatsApp. Présentez le code uniquement au point choisi.',
    noPurchase:
      'Cette inscription gratuite ne constitue pas un achat et ne garantit ni exemplaire ni date.',
    code: 'Code de retrait',
  },
}
function textValue(value: unknown): string {
  return typeof value === 'string' ? value : ''
}
export function renderCommerceEmail(message: OutboxMessage): { subject: string; text: string } {
  const t = copy[message.locale]
  const subject =
    message.kind === 'interest'
      ? t.interest
      : message.kind === 'order_ready'
        ? t.ready
        : message.kind === 'order_access'
          ? t.access
          : message.kind === 'point_changed'
            ? t.changed
            : t.confirmed
  const lines = [subject, `${t.reference}: ${textValue(message.payload.reference)}`]
  const accessUrl = textValue(message.payload.accessUrl)
  if (accessUrl) lines.push(`${t.link}: ${accessUrl}`)
  if (message.kind === 'interest') lines.push(t.noPurchase)
  if (message.kind === 'order_ready' || message.kind === 'point_changed') {
    const point = message.payload.point
    if (point && typeof point === 'object') {
      const fields = point as Record<string, unknown>
      const address =
        fields.address && typeof fields.address === 'object'
          ? (fields.address as Record<string, unknown>)
          : {}
      lines.push(textValue(fields.name), textValue(address.line1), textValue(address.city))
    }
    const code = textValue(message.payload.pickupCode)
    if (code) lines.push(`${t.code}: ${code}`)
    lines.push(t.appointment)
  }
  lines.push('NerLev / Baxhen', 'baxhentech@gmail.com', 'WhatsApp +351 932 529 986')
  return { subject: `NerLev · ${subject}`, text: lines.filter(Boolean).join('\n\n') }
}
export async function isReadyNoticeCurrent(
  services: CommerceServices,
  message: OutboxMessage,
): Promise<boolean> {
  if (message.kind !== 'order_ready') return true
  const orderId = textValue(message.payload.orderId)
  const order = orderId ? await services.repository.findOrderById(orderId) : null
  if (!order || !canDisplayPickupCode(order)) return false
  const snapshot = message.payload.point
  const pointKey =
    snapshot && typeof snapshot === 'object'
      ? textValue((snapshot as Record<string, unknown>).key)
      : ''
  if (
    pointKey !== order.pickupPointKey ||
    textValue(message.payload.pickupCode) !==
      services.security.pickupCode(order.id, order.pickupCodeVersion)
  )
    return false
  // An unavailable/suspended directory is retriable; it must never send a ready notice.
  const point = await services.directory.getPickupPoint(order.pickupPointKey)
  if (!point || point.status !== 'active') throw new CommerceError('pickup_unavailable')
  return true
}
export async function processCommerceJobs(services: CommerceServices, limit = 3) {
  const size = Math.min(Math.max(limit, 1), 10)
  const result = {
    eventsApplied: 0,
    eventFailures: 0,
    paymentsReconciled: 0,
    reconciliationFailures: 0,
    emailsSent: 0,
    emailFailures: 0,
    emailsCancelled: 0,
  }
  if (services.gateway) {
    const gateway = services.gateway
    for (const event of await services.repository.pendingStripeEvents(size)) {
      try {
        const payment = await gateway.resolveEvent(event)
        if (payment) await syncPayment(services, payment, event.id)
        await services.repository.finishStripeEvent(event.id)
        result.eventsApplied++
      } catch {
        await services.repository.finishStripeEvent(event.id, 'processing_failed')
        result.eventFailures++
      }
    }
    for (const attempt of await services.repository.pendingAttempts(size)) {
      if (!attempt.checkoutSessionId) continue
      try {
        await syncPayment(services, await gateway.getCheckout(attempt.checkoutSessionId), null)
        result.paymentsReconciled++
      } catch {
        result.reconciliationFailures++
      }
    }
  }
  const from = process.env.EMAIL_FROM
  const key = process.env.RESEND_API_KEY
  // No sandbox sender or fake successful delivery. Leave the queue pending until configured.
  if (!from || !key || from.includes('@resend.dev')) return result
  const resend = new Resend(key)
  for (const message of await services.repository.claimNotifications(size)) {
    try {
      if (!(await isReadyNoticeCurrent(services, message))) {
        await services.repository.cancelNotification(message.id)
        result.emailsCancelled++
        continue
      }
      const email = renderCommerceEmail(message)
      const response = await resend.emails.send(
        {
          from,
          replyTo: 'baxhentech@gmail.com',
          to: message.email,
          subject: email.subject,
          text: email.text,
        },
        { idempotencyKey: 'nerlev-outbox:' + message.id },
      )
      if (response.error || !response.data?.id) throw new Error('Email provider unavailable')
      await services.repository.finishNotification(message.id)
      result.emailsSent++
    } catch {
      await services.repository.finishNotification(message.id, 'sending_failed')
      result.emailFailures++
    }
  }
  return result
}
