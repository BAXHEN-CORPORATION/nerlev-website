import 'server-only'
import { Resend } from 'resend'
import type { StoreServices } from '../application/ports'
import type { StoreNotification } from '../domain/types'
import { resumeStoreCheckout, syncStorePayment } from '../application/use-cases'

const copy = {
  pt: {
    order_confirmed: 'Pagamento confirmado',
    shipment_sent: 'Livros expedidos',
    order_access: 'Acesso ao seu pedido',
    payment_updated: 'Pagamento atualizado',
    newsletter_confirmation: 'Confirme a sua inscrição',
    newsletter: 'Novidades NerLev',
    reference: 'Referência',
    access: 'Acompanhar pedido',
    confirm: 'Confirmar inscrição',
    unsubscribe: 'Cancelar inscrição',
    tracking: 'Acompanhar envio',
    help: 'Responda a este email para falar connosco.',
  },
  en: {
    order_confirmed: 'Payment confirmed',
    shipment_sent: 'Books dispatched',
    order_access: 'Access your order',
    payment_updated: 'Payment updated',
    newsletter_confirmation: 'Confirm your subscription',
    newsletter: 'NerLev news',
    reference: 'Reference',
    access: 'View order',
    confirm: 'Confirm subscription',
    unsubscribe: 'Unsubscribe',
    tracking: 'Track shipment',
    help: 'Reply to this email to contact us.',
  },
  es: {
    order_confirmed: 'Pago confirmado',
    shipment_sent: 'Libros enviados',
    order_access: 'Acceso a tu pedido',
    payment_updated: 'Pago actualizado',
    newsletter_confirmation: 'Confirma tu suscripción',
    newsletter: 'Novedades NerLev',
    reference: 'Referencia',
    access: 'Ver pedido',
    confirm: 'Confirmar suscripción',
    unsubscribe: 'Cancelar suscripción',
    tracking: 'Seguir envío',
    help: 'Responde a este email para contactarnos.',
  },
  fr: {
    order_confirmed: 'Paiement confirmé',
    shipment_sent: 'Livres expédiés',
    order_access: 'Accès à votre commande',
    payment_updated: 'Paiement actualisé',
    newsletter_confirmation: 'Confirmez votre inscription',
    newsletter: 'Actualités NerLev',
    reference: 'Référence',
    access: 'Voir la commande',
    confirm: 'Confirmer l’inscription',
    unsubscribe: 'Se désinscrire',
    tracking: 'Suivre l’envoi',
    help: 'Répondez à cet email pour nous contacter.',
  },
}
const value = (input: unknown) => (typeof input === 'string' ? input : '')
export function renderStoreEmail(message: StoreNotification): { subject: string; text: string } {
  const t = copy[message.locale]
  const subject =
    message.kind === 'newsletter' ? value(message.payload.subject) || t.newsletter : t[message.kind]
  const lines = [subject]
  if (message.payload.reference) lines.push(`${t.reference}: ${value(message.payload.reference)}`)
  if (message.payload.accessUrl) lines.push(`${t.access}: ${value(message.payload.accessUrl)}`)
  if (message.kind === 'shipment_sent' && message.payload.trackingUrl)
    lines.push(`${t.tracking}: ${value(message.payload.trackingUrl)}`)
  if (message.kind === 'newsletter_confirmation' && message.payload.confirmationUrl)
    lines.push(`${t.confirm}: ${value(message.payload.confirmationUrl)}`)
  if (message.kind === 'newsletter') lines.push(value(message.payload.message))
  if (message.payload.unsubscribeUrl)
    lines.push(`${t.unsubscribe}: ${value(message.payload.unsubscribeUrl)}`)
  lines.push('NerLev / Baxhen', t.help, 'baxhentech@gmail.com')
  return {
    subject: 'NerLev · ' + subject.replace(/[\r\n]/g, ' ').slice(0, 180),
    text: lines.filter(Boolean).join('\n\n'),
  }
}
export async function canSendStoreNotification(
  services: StoreServices,
  message: StoreNotification,
): Promise<boolean> {
  if (!(await services.repository.notificationCurrent(message))) return false
  if (['order_confirmed', 'shipment_sent'].includes(message.kind)) {
    if (!message.orderId) return false
    const order = await services.repository.findOrder(message.orderId)
    if (
      !order ||
      order.paymentStatus !== 'paid' ||
      ['on_hold', 'cancelled'].includes(order.fulfillmentStatus)
    )
      return false
    if (message.kind === 'shipment_sent') {
      const shipment = order.shipments.find((item) => item.id === value(message.payload.shipmentId))
      if (
        !shipment ||
        !['shipped', 'delivered'].includes(shipment.status) ||
        value(message.payload.trackingCode) !== (shipment.trackingCode ?? '') ||
        value(message.payload.trackingUrl) !== (shipment.trackingUrl ?? '')
      )
        return false
    }
  }
  return true
}
export async function processStoreJobs(services: StoreServices, limit = 3) {
  const size = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 10) : 3
  const result = {
    eventsApplied: 0,
    eventFailures: 0,
    paymentsReconciled: 0,
    checkoutsRecovered: 0,
    reconciliationFailures: 0,
    emailsSent: 0,
    emailFailures: 0,
    emailsCancelled: 0,
  }
  if (services.gateway) {
    for (const event of await services.repository.claimEvents(size)) {
      try {
        const payment = await services.gateway.resolveEvent(event)
        if (payment) await syncStorePayment(services, payment, event.id)
        await services.repository.finishEvent(event.id)
        result.eventsApplied++
      } catch {
        await services.repository.finishEvent(event.id, 'processing_failed')
        result.eventFailures++
      }
    }
    for (const { order, attempt } of await services.repository.pendingAttempts(size)) {
      let failed = false
      try {
        if (!attempt.checkoutSessionId) {
          if (!services.paymentsEnabled || (attempt.livemode && !services.livePaymentsEnabled))
            continue
          await resumeStoreCheckout(services, order, attempt)
          result.checkoutsRecovered++
        } else {
          await syncStorePayment(
            services,
            await services.gateway.getCheckout(attempt.checkoutSessionId),
          )
          result.paymentsReconciled++
        }
      } catch {
        failed = true
        result.reconciliationFailures++
      } finally {
        await services.repository.finishAttemptCheck(
          attempt.id,
          failed ? 'reconciliation_failed' : undefined,
        )
      }
    }
  }
  const key = process.env.RESEND_API_KEY,
    from = process.env.EMAIL_FROM
  // An absent or sandbox sender leaves every notification pending, never marked sent.
  if (
    !key ||
    !from ||
    !/@[^\s<>]+\.[^\s<>]+/.test(from) ||
    /@(gmail\.com|resend\.dev)\b/i.test(from)
  )
    return result
  const resend = new Resend(key)
  for (const message of await services.repository.claimNotifications(size)) {
    try {
      const email = renderStoreEmail(message)
      if (!(await canSendStoreNotification(services, message))) {
        await services.repository.cancelNotification(message.id)
        result.emailsCancelled++
        continue
      }
      const unsubscribe = message.kind === 'newsletter' ? value(message.payload.unsubscribeUrl) : ''
      const response = await resend.emails.send(
        {
          from,
          replyTo: 'baxhentech@gmail.com',
          to: message.email,
          subject: email.subject,
          text: email.text,
          ...(unsubscribe ? { headers: { 'List-Unsubscribe': `<${unsubscribe}>` } } : {}),
        },
        { idempotencyKey: `nerlev-store-outbox:${message.id}` },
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
