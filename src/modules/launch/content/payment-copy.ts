import type { Locale } from '@/lib/i18n/routing'
import type { PaymentStatus } from '@/modules/commerce/domain/types'
const pt = {
  unpaid: 'Pagamento não concluído',
  unpaidText:
    'Ainda não há pagamento confirmado neste pedido. Consulte o estado antes de iniciar outro pagamento.',
  pending: 'A confirmar pagamento',
  pendingText:
    'Não volte a pagar enquanto verificamos esta operação. Pode atualizar o estado ou pedir ajuda com a referência.',
  exception: 'Pagamento em análise',
  exceptionText:
    'Esta operação precisa de verificação. Não volte a pagar; contacte o atendimento com a referência.',
  refund_pending: 'Reembolso em processamento',
  refund_pendingText:
    'O reembolso ainda está em processamento. Contacte o atendimento para acompanhar a situação.',
  partially_refunded: 'Reembolso parcial registado',
  partially_refundedText:
    'Há um reembolso parcial neste pedido. Confirme com o atendimento quais exemplares continuam disponíveis.',
  refunded: 'Pagamento reembolsado',
  refundedText:
    'O pagamento deste pedido foi reembolsado. O código de levantamento não está disponível.',
  hold: 'Levantamento temporariamente indisponível',
  holdText:
    'O pedido precisa de verificação antes do levantamento. Contacte o atendimento com a referência.',
  cancelledReturn: 'Regressou do pagamento',
  cancelledReturnText:
    'Sair do Stripe não confirma um pagamento nem o seu cancelamento. Se chegou a pagar ou ficou com dúvidas, consulte o pedido antes de tentar novamente.',
  helpSaved:
    'Mensagem registada. Guarde a referência; o atendimento responderá pelo email indicado.',
}
type Copy = { [K in keyof typeof pt]: string }
const en: Copy = {
  unpaid: 'Payment not completed',
  unpaidText:
    'There is no confirmed payment for this order yet. Check its status before starting another payment.',
  pending: 'Confirming payment',
  pendingText:
    'Do not pay again while we check this operation. Refresh its status or ask for help with your reference.',
  exception: 'Payment under review',
  exceptionText:
    'This operation needs review. Do not pay again; contact support with your reference.',
  refund_pending: 'Refund processing',
  refund_pendingText: 'The refund is still processing. Contact support to follow its progress.',
  partially_refunded: 'Partial refund recorded',
  partially_refundedText:
    'A partial refund has been recorded for this order. Check with support which copies remain available.',
  refunded: 'Payment refunded',
  refundedText: 'Payment for this order has been refunded. The collection code is unavailable.',
  hold: 'Collection temporarily unavailable',
  holdText: 'This order needs review before collection. Contact support with your reference.',
  cancelledReturn: 'You returned from payment',
  cancelledReturnText:
    'Leaving Stripe does not confirm a payment or its cancellation. If you paid or are unsure, check your order before trying again.',
  helpSaved: 'Message recorded. Keep your reference; support will reply to the email you provided.',
}
const es: Copy = {
  unpaid: 'Pago no completado',
  unpaidText:
    'Todavía no hay un pago confirmado para este pedido. Consulte su estado antes de iniciar otro pago.',
  pending: 'Confirmando el pago',
  pendingText:
    'No vuelva a pagar mientras comprobamos la operación. Actualice el estado o pida ayuda con la referencia.',
  exception: 'Pago en revisión',
  exceptionText:
    'Esta operación necesita revisión. No vuelva a pagar; contacte con atención al cliente e indique la referencia.',
  refund_pending: 'Reembolso en proceso',
  refund_pendingText:
    'El reembolso sigue en proceso. Contacte con atención al cliente para conocer su estado.',
  partially_refunded: 'Reembolso parcial registrado',
  partially_refundedText:
    'Se ha registrado un reembolso parcial. Consulte con atención al cliente qué ejemplares siguen disponibles.',
  refunded: 'Pago reembolsado',
  refundedText:
    'El pago de este pedido se ha reembolsado. El código de recogida no está disponible.',
  hold: 'Recogida temporalmente no disponible',
  holdText:
    'El pedido necesita revisión antes de recogerlo. Contacte con atención al cliente e indique la referencia.',
  cancelledReturn: 'Ha vuelto del pago',
  cancelledReturnText:
    'Salir de Stripe no confirma un pago ni su cancelación. Si ha pagado o tiene dudas, consulte el pedido antes de volver a intentarlo.',
  helpSaved:
    'Mensaje registrado. Guarde la referencia; atención al cliente responderá al email indicado.',
}
const fr: Copy = {
  unpaid: 'Paiement non terminé',
  unpaidText:
    'Aucun paiement n’est encore confirmé pour cette commande. Vérifiez son état avant de commencer un autre paiement.',
  pending: 'Confirmation du paiement',
  pendingText:
    'Ne payez pas à nouveau pendant la vérification. Actualisez l’état ou demandez de l’aide avec la référence.',
  exception: 'Paiement en cours de vérification',
  exceptionText:
    'Cette opération doit être vérifiée. Ne payez pas à nouveau ; contactez le service client avec la référence.',
  refund_pending: 'Remboursement en cours',
  refund_pendingText:
    'Le remboursement est toujours en cours. Contactez le service client pour suivre son état.',
  partially_refunded: 'Remboursement partiel enregistré',
  partially_refundedText:
    'Un remboursement partiel est enregistré. Vérifiez auprès du service client quels exemplaires restent disponibles.',
  refunded: 'Paiement remboursé',
  refundedText:
    'Le paiement de cette commande a été remboursé. Le code de retrait n’est pas disponible.',
  hold: 'Retrait temporairement indisponible',
  holdText:
    'Cette commande doit être vérifiée avant le retrait. Contactez le service client avec la référence.',
  cancelledReturn: 'Vous êtes revenu du paiement',
  cancelledReturnText:
    'Quitter Stripe ne confirme ni un paiement ni son annulation. Si vous avez payé ou avez un doute, vérifiez la commande avant de réessayer.',
  helpSaved:
    'Message enregistré. Conservez la référence ; le service client répondra à l’email indiqué.',
}
export function paymentCopy(locale: Locale): Copy {
  return { pt, en, es, fr }[locale]
}
export function paymentFeedback(
  status: PaymentStatus,
  locale: Locale,
): { title: string; text: string } | null {
  if (status === 'paid') return null
  const c = paymentCopy(locale)
  return { title: c[status], text: c[`${status}Text`] }
}
