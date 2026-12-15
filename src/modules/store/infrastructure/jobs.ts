import 'server-only'
import { Resend } from 'resend'
import type { StoreServices } from '../application/ports'
import type { StoreNotification, StoreOrder, StorePaymentStatus } from '../domain/types'
import { resumeStoreCheckout, syncStorePayment } from '../application/use-cases'
import { createOrderDocumentAttachments } from './order-documents'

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
    summary: 'Resumo da encomenda',
    books: 'Livros',
    quantity: 'Quantidade',
    subtotal: 'Subtotal dos livros',
    shipping: 'Portes',
    total: 'Total da encomenda',
    destination: 'Destino',
    shipment: 'Remessa',
    dispatch: 'Expedição em até',
    businessDays: 'dias úteis após confirmação do pagamento',
    preorder: 'Pré-venda — previsão de disponibilidade',
    pending: 'por confirmar',
    dispatchedAt: 'Expedido em',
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
    summary: 'Order summary',
    books: 'Books',
    quantity: 'Quantity',
    subtotal: 'Books subtotal',
    shipping: 'Delivery',
    total: 'Order total',
    destination: 'Destination',
    shipment: 'Shipment',
    dispatch: 'Dispatch within',
    businessDays: 'business days after payment confirmation',
    preorder: 'Preorder — expected availability',
    pending: 'to be confirmed',
    dispatchedAt: 'Dispatched on',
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
    summary: 'Resumen del pedido',
    books: 'Libros',
    quantity: 'Cantidad',
    subtotal: 'Subtotal de libros',
    shipping: 'Envío',
    total: 'Total del pedido',
    destination: 'Destino',
    shipment: 'Remesa',
    dispatch: 'Expedición en un máximo de',
    businessDays: 'días hábiles tras confirmar el pago',
    preorder: 'Preventa — disponibilidad prevista',
    pending: 'por confirmar',
    dispatchedAt: 'Expedido el',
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
    summary: 'Récapitulatif de la commande',
    books: 'Livres',
    quantity: 'Quantité',
    subtotal: 'Sous-total des livres',
    shipping: 'Livraison',
    total: 'Total de la commande',
    destination: 'Destination',
    shipment: 'Colis',
    dispatch: 'Expédition sous',
    businessDays: 'jours ouvrés après confirmation du paiement',
    preorder: 'Précommande — disponibilité prévue',
    pending: 'à confirmer',
    dispatchedAt: 'Expédié le',
  },
}
const value = (input: unknown) => (typeof input === 'string' ? input : '')
const paymentStatusCopy: Record<StoreNotification['locale'], Record<StorePaymentStatus, string>> = {
  pt: {
    unpaid: 'O pagamento ainda não foi confirmado.',
    pending: 'O pagamento está pendente.',
    paid: 'O pagamento está confirmado.',
    refund_pending: 'O reembolso está pendente.',
    partially_refunded: 'O pagamento foi parcialmente reembolsado.',
    refunded: 'O pagamento foi reembolsado na totalidade.',
    exception: 'O pagamento precisa de revisão. Contacte o atendimento.',
  },
  en: {
    unpaid: 'Payment has not been confirmed yet.',
    pending: 'Payment is pending.',
    paid: 'Payment is confirmed.',
    refund_pending: 'The refund is pending.',
    partially_refunded: 'The payment has been partially refunded.',
    refunded: 'The payment has been refunded in full.',
    exception: 'The payment needs review. Please contact support.',
  },
  es: {
    unpaid: 'El pago todavía no se ha confirmado.',
    pending: 'El pago está pendiente.',
    paid: 'El pago está confirmado.',
    refund_pending: 'El reembolso está pendiente.',
    partially_refunded: 'El pago se ha reembolsado parcialmente.',
    refunded: 'El pago se ha reembolsado en su totalidad.',
    exception: 'El pago necesita revisión. Contacta con atención al cliente.',
  },
  fr: {
    unpaid: 'Le paiement n’a pas encore été confirmé.',
    pending: 'Le paiement est en attente.',
    paid: 'Le paiement est confirmé.',
    refund_pending: 'Le remboursement est en attente.',
    partially_refunded: 'Le paiement a été partiellement remboursé.',
    refunded: 'Le paiement a été intégralement remboursé.',
    exception: 'Le paiement nécessite une vérification. Contactez notre assistance.',
  },
}
export function renderStoreEmail(
  message: StoreNotification,
  order?: StoreOrder,
): { subject: string; text: string } {
  const t = copy[message.locale]
  const subject =
    message.kind === 'newsletter' ? value(message.payload.subject) || t.newsletter : t[message.kind]
  const lines = [subject]
  if (message.kind === 'payment_updated') {
    const status =
      paymentStatusCopy[message.locale][value(message.payload.paymentStatus) as StorePaymentStatus]
    if (typeof status === 'string') lines.push(status)
  }
  if (message.payload.reference) lines.push(`${t.reference}: ${value(message.payload.reference)}`)
  if (order && ['order_confirmed', 'shipment_sent'].includes(message.kind)) {
    const money = (minor: number) =>
      new Intl.NumberFormat(message.locale, { style: 'currency', currency: 'EUR' }).format(
        minor / 100,
      )
    lines.push(
      t.summary,
      `${t.books}:\n` +
        order.quote.lines
          .map(
            (line) =>
              `${line.title} · ${line.editionLanguage.toUpperCase()} · ${t.quantity}: ${line.quantity}`,
          )
          .join('\n'),
    )
    lines.push(
      `${t.subtotal}: ${money(order.quote.booksSubtotalMinor)}`,
      `${t.shipping}: ${money(order.quote.shippingTotalMinor)}`,
      `${t.total}: ${money(order.quote.totalMinor)}`,
    )
    const address = order.address
    lines.push(
      `${t.destination}:\n` +
        [
          address.recipientName,
          address.line1,
          address.line2,
          `${address.postalCode} ${address.city}`,
          address.country,
        ]
          .filter(Boolean)
          .join('\n'),
    )
    order.shipments.forEach((shipment, index) => {
      if (message.kind === 'shipment_sent' && shipment.id !== value(message.payload.shipmentId))
        return
      lines.push(`${t.shipment}: ${index + 1}/${order.shipments.length}`)
      if (message.kind === 'shipment_sent') {
        lines.push(
          ...shipment.allocations.map((allocation) => {
            const book = order.quote.lines.find((line) => line.sku === allocation.sku)
            return `${book?.title ?? allocation.sku} · ${book?.editionLanguage.toUpperCase() ?? ''} · ${t.quantity}: ${allocation.quantity}`
          }),
        )
        if (shipment.shippedAt)
          lines.push(
            `${t.dispatchedAt}: ${new Intl.DateTimeFormat(message.locale, { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Lisbon' }).format(new Date(shipment.shippedAt))}`,
          )
      } else
        lines.push(
          shipment.saleKind === 'stock'
            ? `${t.dispatch} ${shipment.dispatchBusinessDays} ${t.businessDays}`
            : `${t.preorder}: ${shipment.preorderReleaseAt ?? t.pending}`,
        )
    })
  }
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
  orderContext?: StoreOrder,
): Promise<boolean> {
  if (!(await services.repository.notificationCurrent(message))) return false
  if (['order_confirmed', 'shipment_sent'].includes(message.kind)) {
    if (!message.orderId) return false
    const order = orderContext ?? (await services.repository.findOrder(message.orderId))
    if (
      !order ||
      order.id !== message.orderId ||
      order.email.trim().toLowerCase() !== message.email.trim().toLowerCase() ||
      order.locale !== message.locale ||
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
      const needsOrder = ['order_confirmed', 'shipment_sent'].includes(message.kind)
      const order =
        needsOrder && message.orderId ? await services.repository.findOrder(message.orderId) : null
      if (!(await canSendStoreNotification(services, message, order ?? undefined))) {
        await services.repository.cancelNotification(message.id)
        result.emailsCancelled++
        continue
      }
      if (needsOrder && !order) throw new Error('Order unavailable')
      const email = renderStoreEmail(message, order ?? undefined)
      const attachments =
        message.kind === 'order_confirmed' && order ? createOrderDocumentAttachments(order) : []
      const unsubscribe = message.kind === 'newsletter' ? value(message.payload.unsubscribeUrl) : ''
      const response = await resend.emails.send(
        {
          from,
          replyTo: 'baxhentech@gmail.com',
          to: message.email,
          subject: email.subject,
          text: email.text,
          ...(attachments.length ? { attachments } : {}),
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
