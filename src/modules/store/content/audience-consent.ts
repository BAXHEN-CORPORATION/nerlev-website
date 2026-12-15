import type { AudienceInput, StoreLocale } from '../domain/types'

export const AUDIENCE_CONSENT_VERSION = 'store-audience-2026-12-15-v1'
const text = {
  pt: {
    amazon:
      'Guardamos o seu nome, email e a edição procurada para registar este pedido de acesso à Amazon. O pagamento e a entrega serão tratados pela Amazon. Só enviamos novidades se autorizar abaixo.',
    newsletter:
      'Usamos o seu nome e email para enviar as novidades que autorizar. Confirme a inscrição pelo email que receberá. Pode cancelar a qualquer momento.',
    suggestion:
      'Usamos os dados deste formulário para analisar a sua sugestão e, se necessário, responder. Só enviamos novidades se autorizar abaixo.',
    marketing: 'Quero receber por email novos livros, lançamentos e emoções da NerLev.',
    marketingHint:
      'Opcional. A sua escolha não altera a compra nem o acesso à Amazon. Pode cancelar em qualquer email.',
    familyHint:
      'Informações opcionais para conhecermos os interesses das famílias. Não envie nomes, datas de nascimento ou outros dados que identifiquem crianças.',
    amazonSubmit: 'Continuar para a Amazon',
    newsletterSubmit: 'Pedir inscrição',
    suggestionSubmit: 'Enviar sugestão',
  },
  en: {
    amazon:
      'We store your name, email and selected edition to record this Amazon access request. Amazon handles payment and delivery. We only send news if you opt in below.',
    newsletter:
      'We use your name and email to send the news you agree to receive. Confirm your subscription using the email we send. You can unsubscribe at any time.',
    suggestion:
      'We use this form to review your suggestion and reply if needed. We only send news if you opt in below.',
    marketing: 'Email me about new NerLev books, releases and emotions.',
    marketingHint:
      'Optional. Your choice does not affect a purchase or access to Amazon. Unsubscribe using any email.',
    familyHint:
      'Optional information to help us understand family interests. Do not send children’s names, dates of birth or other identifying details.',
    amazonSubmit: 'Continue to Amazon',
    newsletterSubmit: 'Request subscription',
    suggestionSubmit: 'Send suggestion',
  },
  es: {
    amazon:
      'Guardamos tu nombre, email y la edición elegida para registrar esta solicitud de acceso a Amazon. Amazon gestiona el pago y la entrega. Solo enviamos novedades si lo autorizas abajo.',
    newsletter:
      'Usamos tu nombre y email para enviarte las novedades que autorices. Confirma la suscripción en el email que recibirás. Puedes cancelarla cuando quieras.',
    suggestion:
      'Usamos este formulario para revisar tu sugerencia y responder si es necesario. Solo enviamos novedades si lo autorizas abajo.',
    marketing: 'Quiero recibir por email nuevos libros, lanzamientos y emociones de NerLev.',
    marketingHint:
      'Opcional. Tu elección no afecta a la compra ni al acceso a Amazon. Puedes cancelar desde cualquier email.',
    familyHint:
      'Información opcional para conocer los intereses de las familias. No envíes nombres, fechas de nacimiento ni otros datos que identifiquen a menores.',
    amazonSubmit: 'Continuar a Amazon',
    newsletterSubmit: 'Solicitar suscripción',
    suggestionSubmit: 'Enviar sugerencia',
  },
  fr: {
    amazon:
      'Nous conservons votre nom, email et l’édition choisie pour enregistrer cette demande d’accès à Amazon. Amazon gère le paiement et la livraison. Nous envoyons des nouveautés uniquement avec votre accord ci-dessous.',
    newsletter:
      'Nous utilisons votre nom et votre email pour envoyer les nouveautés que vous autorisez. Confirmez votre inscription dans l’email reçu. Vous pouvez vous désinscrire à tout moment.',
    suggestion:
      'Nous utilisons ce formulaire pour étudier votre suggestion et répondre si nécessaire. Nous envoyons des nouveautés uniquement avec votre accord ci-dessous.',
    marketing:
      'Je souhaite recevoir par email les nouveaux livres, lancements et émotions de NerLev.',
    marketingHint:
      'Facultatif. Votre choix ne change ni l’achat ni l’accès à Amazon. Vous pouvez vous désinscrire dans chaque email.',
    familyHint:
      'Informations facultatives pour connaître les intérêts des familles. N’envoyez aucun nom, date de naissance ou autre renseignement permettant d’identifier un enfant.',
    amazonSubmit: 'Continuer vers Amazon',
    newsletterSubmit: 'Demander une inscription',
    suggestionSubmit: 'Envoyer une suggestion',
  },
} as const

export function storeAudienceConsent(locale: StoreLocale, kind: AudienceInput['kind']) {
  const copy = text[locale]
  const newsletterHint = {
    pt: 'A inscrição só fica ativa depois de confirmar o email. Pode cancelar a qualquer momento.',
    en: 'Your subscription starts after email confirmation. You can unsubscribe at any time.',
    es: 'La suscripción se activa después de confirmar el email. Puedes cancelarla cuando quieras.',
    fr: 'L’inscription est activée après confirmation de l’email. Vous pouvez vous désinscrire à tout moment.',
  }
  return {
    textVersion: AUDIENCE_CONSENT_VERSION,
    purpose: kind,
    notice: copy[kind],
    marketingLabel: copy.marketing,
    marketingHint: kind === 'newsletter' ? newsletterHint[locale] : copy.marketingHint,
    familyHint: copy.familyHint,
    submitLabel:
      kind === 'amazon'
        ? copy.amazonSubmit
        : kind === 'newsletter'
          ? copy.newsletterSubmit
          : copy.suggestionSubmit,
  }
}
