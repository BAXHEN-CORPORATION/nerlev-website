import type { CommerceLocale, InterestConsentSnapshot, InterestInput } from './types'

/** Bump this identifier when any of these consent texts changes; stored snapshots stay immutable. */
export const INTEREST_CONSENT_TEXT_VERSION = 'nerlev-interest-consent-2026-12-01-v1'
interface InterestConsentCopy {
  interestNotice: string
  newsNotice: string
  interestAction: string
  newsAction: string
  marketingLabel: string
  marketingHint: string
}
/** Shared public copy only: the UI and server audit snapshot read this same source. */
export const interestConsentCopy: Readonly<Record<CommerceLocale, Readonly<InterestConsentCopy>>> =
  {
    pt: {
      interestNotice: 'Não é uma compra e não garante exemplar, data ou levantamento.',
      newsNotice: 'Este registo não é uma reserva nem uma promessa de envio.',
      interestAction: 'Registar interesse',
      newsAction: 'Receba novidades no seu país',
      marketingLabel: 'Quero também receber novidades e futuros lançamentos da NerLev.',
      marketingHint: 'Opcional e separado do pedido. Pode cancelar a qualquer momento.',
    },
    en: {
      interestNotice: 'It is not a purchase and does not guarantee a copy, date or collection.',
      newsNotice: 'This registration is not a reservation or a promise of delivery.',
      interestAction: 'Register interest',
      newsAction: 'Get news for your country',
      marketingLabel: 'I would also like NerLev news and future releases.',
      marketingHint: 'Optional and separate from your request. Unsubscribe at any time.',
    },
    es: {
      interestNotice: 'No es una compra ni garantiza un ejemplar, fecha o recogida.',
      newsNotice: 'Este registro no es una reserva ni una promesa de envío.',
      interestAction: 'Registrar interés',
      newsAction: 'Recibir novedades en mi país',
      marketingLabel: 'Quiero recibir también novedades y futuros lanzamientos de NerLev.',
      marketingHint: 'Opcional y separado del pedido. Puede darse de baja cuando quiera.',
    },
    fr: {
      interestNotice:
        'Ce n’est pas un achat et cela ne garantit ni exemplaire, ni date, ni retrait.',
      newsNotice: 'Cette inscription n’est ni une réservation ni une promesse de livraison.',
      interestAction: 'Manifester mon intérêt',
      newsAction: 'Recevoir des nouvelles dans mon pays',
      marketingLabel: 'Je souhaite aussi recevoir les nouvelles et futurs livres de NerLev.',
      marketingHint: 'Facultatif et distinct de la commande. Désinscription à tout moment.',
    },
  }

export function createInterestConsentSnapshot(
  kind: InterestInput['kind'],
  locale: CommerceLocale,
): InterestConsentSnapshot {
  const copy = interestConsentCopy[locale]
  return {
    textVersion: INTEREST_CONSENT_TEXT_VERSION,
    locale,
    purpose: kind,
    notice: kind === 'portugal_interest' ? copy.interestNotice : copy.newsNotice,
    submitLabel: kind === 'portugal_interest' ? copy.interestAction : copy.newsAction,
    marketing: { label: copy.marketingLabel, hint: copy.marketingHint },
  }
}
