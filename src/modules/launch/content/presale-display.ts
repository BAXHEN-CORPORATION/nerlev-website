import type { Locale } from '@/lib/i18n/routing'
import type { SalesOffer } from '@/modules/commerce/domain/types'
import { CHECKOUT_CREATION_WINDOW_SECONDS } from '@/modules/commerce/domain/rules'

const text = {
  pt: {
    open: 'Pré-venda em Portugal',
    upcoming: 'A pré-venda será anunciada em breve.',
    unavailable: 'Pagamentos temporariamente indisponíveis',
    ending: 'Terminou o prazo para iniciar novos pagamentos',
    closed: 'Pré-venda encerrada',
    upcomingMessage:
      'Pode conhecer o livro, ler a amostra e registar o seu interesse para receber novidades.',
    unavailableMessage:
      'Não é possível iniciar um pagamento neste momento. Contacte o atendimento se precisar de ajuda.',
    endingMessage: 'Pode concluir uma sessão de pagamento já aberta enquanto ela estiver válida.',
    closedMessage: 'Não é possível iniciar um novo pagamento para esta pré-venda.',
    deadline: 'Prazo para iniciar novos pagamentos: até {time} de {date}, hora de Lisboa.',
    pastDeadline:
      'O prazo para iniciar novos pagamentos terminou às {time} de {date}, hora de Lisboa.',
    sessions:
      'As sessões de pagamento já abertas expiram, no máximo, às {time} de {date}, hora de Lisboa.',
    pastSessions: 'As sessões abertas tinham como limite {time} de {date}, hora de Lisboa.',
    planned: 'Prazo previsto da pré-venda: {date}.',
    unknown: 'Consulte o prazo apresentado na oferta de pré-venda em Portugal.',
    processing:
      'Pagamentos já em processamento podem ser confirmados posteriormente. Acompanhe o seu pedido.',
  },
  en: {
    open: 'Pre-order in Portugal',
    upcoming: 'The pre-order will be announced soon.',
    unavailable: 'Payments temporarily unavailable',
    ending: 'The deadline to start a new payment has passed',
    closed: 'Pre-order closed',
    upcomingMessage: 'Discover the book, read the sample and register your interest for updates.',
    unavailableMessage: 'A payment cannot be started right now. Contact support if you need help.',
    endingMessage: 'You can finish a payment session that is already open while it remains valid.',
    closedMessage: 'New payments cannot be started for this pre-order.',
    deadline: 'Deadline to start a new payment: {time} on {date}, Lisbon time.',
    pastDeadline: 'The deadline to start a new payment was {time} on {date}, Lisbon time.',
    sessions: 'Payment sessions already open expire no later than {time} on {date}, Lisbon time.',
    pastSessions: 'Open payment sessions had a deadline of {time} on {date}, Lisbon time.',
    planned: 'Planned pre-order deadline: {date}.',
    unknown: 'See the deadline shown in the pre-order offer for Portugal.',
    processing:
      'Payments already being processed may be confirmed later. Check your order for updates.',
  },
  es: {
    open: 'Preventa en Portugal',
    upcoming: 'La preventa se anunciará pronto.',
    unavailable: 'Pagos temporalmente no disponibles',
    ending: 'Terminó el plazo para iniciar nuevos pagos',
    closed: 'Preventa cerrada',
    upcomingMessage:
      'Conozca el libro, lea la muestra y registre su interés para recibir novedades.',
    unavailableMessage:
      'No es posible iniciar un pago en este momento. Contacte con atención al cliente si necesita ayuda.',
    endingMessage: 'Puede completar una sesión de pago ya abierta mientras siga siendo válida.',
    closedMessage: 'No se pueden iniciar nuevos pagos para esta preventa.',
    deadline: 'Plazo para iniciar nuevos pagos: hasta las {time} del {date}, hora de Lisboa.',
    pastDeadline:
      'El plazo para iniciar nuevos pagos terminó a las {time} del {date}, hora de Lisboa.',
    sessions:
      'Las sesiones de pago ya abiertas caducan, como máximo, a las {time} del {date}, hora de Lisboa.',
    pastSessions: 'Las sesiones abiertas tenían como límite las {time} del {date}, hora de Lisboa.',
    planned: 'Plazo previsto de la preventa: {date}.',
    unknown: 'Consulte el plazo indicado en la oferta de preventa para Portugal.',
    processing: 'Los pagos que ya están en proceso pueden confirmarse después. Consulte su pedido.',
  },
  fr: {
    open: 'Précommande au Portugal',
    upcoming: 'La précommande sera annoncée prochainement.',
    unavailable: 'Paiements temporairement indisponibles',
    ending: 'Le délai pour commencer un nouveau paiement est passé',
    closed: 'Précommande clôturée',
    upcomingMessage:
      'Découvrez le livre, lisez l’extrait et manifestez votre intérêt pour recevoir des nouvelles.',
    unavailableMessage:
      'Il est impossible de commencer un paiement actuellement. Contactez le service client si nécessaire.',
    endingMessage:
      'Vous pouvez terminer une session de paiement déjà ouverte tant qu’elle reste valide.',
    closedMessage: 'Aucun nouveau paiement ne peut être commencé pour cette précommande.',
    deadline:
      'Date limite pour commencer un nouveau paiement : {date} à {time}, heure de Lisbonne.',
    pastDeadline:
      'Le délai pour commencer un nouveau paiement était fixé à {time} le {date}, heure de Lisbonne.',
    sessions:
      'Les sessions de paiement déjà ouvertes expirent au plus tard à {time} le {date}, heure de Lisbonne.',
    pastSessions: 'Les sessions ouvertes avaient pour limite {time} le {date}, heure de Lisbonne.',
    planned: 'Fin prévue de la précommande : {date}.',
    unknown: 'Consultez le délai indiqué dans l’offre de précommande pour le Portugal.',
    processing:
      'Les paiements déjà en cours de traitement peuvent être confirmés plus tard. Consultez votre commande.',
  },
} as const
const localeCodes = { pt: 'pt-PT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR' } as const
const timeZone = 'Europe/Lisbon'
function calendar(value: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeCodes[locale], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone,
  }).format(value)
}
function clock(value: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeCodes[locale], {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(value)
}
function timed(template: string, value: Date, locale: Locale) {
  return template.replace('{date}', calendar(value, locale)).replace('{time}', clock(value, locale))
}
function closingMs(offer: SalesOffer) {
  return offer.closingAt ? Date.parse(offer.closingAt) : NaN
}
function plannedDate(offer: SalesOffer) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(offer.closesOn)) return null
  const date = new Date(offer.closesOn + 'T12:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === offer.closesOn
    ? date
    : null
}

export type PresaleDisplayKind = 'open' | 'upcoming' | 'unavailable' | 'ending' | 'closed'
export function presaleDeadline(
  offer: SalesOffer | null,
  locale: Locale,
  now = new Date(),
): string {
  const t = text[locale]
  if (!offer) return t.unknown
  const closes = closingMs(offer)
  if (Number.isFinite(closes)) {
    const startDeadline = new Date(
      Math.floor(closes / 1000) * 1000 - CHECKOUT_CREATION_WINDOW_SECONDS * 1000,
    )
    return timed(
      now.getTime() > startDeadline.getTime() ? t.pastDeadline : t.deadline,
      startDeadline,
      locale,
    )
  }
  const planned = plannedDate(offer)
  return planned ? t.planned.replace('{date}', calendar(planned, locale)) : t.unknown
}
export function presaleDisplay(
  offer: SalesOffer,
  checkoutAvailable: boolean,
  locale: Locale,
  now = new Date(),
) {
  const t = text[locale],
    closes = closingMs(offer),
    opens = offer.opensAt ? Date.parse(offer.opensAt) : null,
    nowMs = now.getTime()
  const validClose = Number.isFinite(closes),
    invalidSchedule = opens !== null && (!Number.isFinite(opens) || (validClose && opens >= closes))
  let kind: PresaleDisplayKind
  if (!Number.isFinite(nowMs) || invalidSchedule) kind = 'unavailable'
  else if (offer.status === 'closed' || (validClose && nowMs >= closes)) kind = 'closed'
  else if (offer.status === 'draft' || (opens !== null && nowMs < opens)) kind = 'upcoming'
  else if (!validClose) kind = 'unavailable'
  else if (
    validClose &&
    nowMs > Math.floor(closes / 1000) * 1000 - CHECKOUT_CREATION_WINDOW_SECONDS * 1000
  )
    kind = 'ending'
  else kind = checkoutAvailable ? 'open' : 'unavailable'
  const message =
    kind === 'open'
      ? ''
      : kind === 'upcoming'
        ? t.upcomingMessage
        : kind === 'unavailable'
          ? t.unavailableMessage
          : kind === 'ending'
            ? t.endingMessage
            : t.closedMessage
  return {
    kind,
    canCheckout: kind === 'open' && checkoutAvailable,
    title: t[kind],
    message,
    deadline: presaleDeadline(offer, locale, now),
    sessionDeadline: validClose
      ? timed(nowMs >= closes ? t.pastSessions : t.sessions, new Date(closes), locale)
      : null,
    processingNote: kind === 'ending' || kind === 'closed' ? t.processing : null,
  }
}
