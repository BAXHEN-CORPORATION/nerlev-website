import type { Locale } from '@/lib/i18n/routing'
import { legalDraftText } from './legal-draft'

type Section = [string, string]
interface InstitutionalText {
  shop: string
  suggestions: string
  news: string
  recovery: string
  legacyRecovery: string
  partnersLead: string
  partners: Section[]
  helpLead: string
  faq: Section[]
  termsLead: string
  privacyLead: string
  legalPending: string
  terms: Section[]
  privacy: Section[]
}
/** Operational information, still a legal draft. This file never activates checkout. */
export const institutionalText: Record<Locale, InstitutionalText> = {
  pt: {
    shop: 'Conhecer o livro e escolher a edição',
    suggestions: 'Sugerir uma emoção ou livro',
    news: 'Receber novidades',
    recovery: 'Recuperar acesso a um pedido da loja',
    legacyRecovery: 'Recuperar um pedido anterior com levantamento',
    partnersLead: 'Partilhe histórias que ajudam famílias a conversar sobre o coração e a fé.',
    partners: [
      [
        'Leitura em comunidade',
        'Igrejas podem apresentar o livro às famílias, organizar momentos de leitura e partilhar a página da NerLev.',
      ],
      [
        'Encomendas e entrega',
        'A loja atual envia livros pelo correio para moradas em Portugal, incluindo ilhas. O levantamento numa igreja só existe quando estiver expressamente combinado para um pedido; não é uma opção automática da loja postal.',
      ],
      [
        'Falar sobre uma parceria',
        'Envie o nome da igreja, a localidade e a sua ideia por email ou WhatsApp. Condições de grupo, descontos, comissões e pontos de levantamento precisam de um acordo próprio.',
      ],
    ],
    helpLead:
      'Fale connosco sobre livros, encomendas e leitura em família. Para uma encomenda existente, indique a referência; não envie dados de cartão nem o seu link privado em canais públicos.',
    faq: [
      [
        'Para onde enviam?',
        'A compra na loja postal destina-se a Portugal continental, Açores e Madeira. Para outros países, escolha a edição e o país na página de compra; quando houver um destino verificado, poderá abrir diretamente a edição na Amazon, sem indicar nome ou email. Receber novidades é opcional e separado desse acesso.',
      ],
      [
        'Quando é expedido?',
        'Os exemplares em stock são expedidos em até cinco dias úteis após confirmação do pagamento. Este é o prazo de expedição, não o de entrega pelos correios.',
      ],
      [
        'Quanto custam os portes?',
        'O carrinho apresenta os portes e o total antes de pagar. Os portes são gratuitos a partir de €40 em livros. Uma encomenda pode seguir em mais de uma remessa, com as condições apresentadas no resumo.',
      ],
      [
        'Como acompanho o pedido?',
        'Use o link privado enviado por email ou recupere o acesso com email e referência. Um código de acompanhamento postal só é apresentado quando existir para a modalidade usada.',
      ],
      [
        'O pagamento ainda está pendente',
        'Voltar do Stripe não confirma, por si só, o pagamento. Consulte o pedido e contacte-nos em caso de dúvida antes de pagar novamente.',
      ],
      [
        'Tenho um pedido anterior para levantar numa igreja',
        'Os pedidos anteriores mantêm o seu acesso e as condições que lhes foram apresentadas. Use o link original ou a recuperação de pedidos anteriores; não precisa de fazer uma nova compra.',
      ],
    ],
    ...legalDraftText.pt,
  },
  en: {
    shop: 'Discover the book and choose an edition',
    suggestions: 'Suggest an emotion or book',
    news: 'Receive news',
    recovery: 'Recover store order access',
    legacyRecovery: 'Recover an earlier collection order',
    partnersLead: 'Share stories that help families talk about the heart and faith.',
    partners: [
      [
        'Reading together',
        'Churches can introduce the book to families, organise reading moments and share the NerLev page.',
      ],
      [
        'Orders and delivery',
        'The current store posts books to addresses in Portugal, including the islands. Church collection exists only when expressly arranged for a specific order; it is not an automatic option in the postal store.',
      ],
      [
        'Discuss a partnership',
        'Email or WhatsApp us with the church name, location and your idea. Group terms, discounts, commissions and collection points need a separate agreement.',
      ],
    ],
    helpLead:
      'Contact us about books, orders and reading together. For an existing order, include its reference; never post card details or your private order link publicly.',
    faq: [
      [
        'Where do you deliver?',
        'Postal store purchases are for mainland Portugal, the Azores and Madeira. For other countries, choose an edition and country on the purchase page; a verified Amazon edition can be opened directly without entering a name or email. Receiving news is optional and separate from that access.',
      ],
      [
        'When is the order dispatched?',
        'In-stock copies are dispatched within five business days after payment confirmation. This is the dispatch period, not the postal delivery time.',
      ],
      [
        'How much is delivery?',
        'The cart shows delivery charges and the total before payment. Delivery is free for orders with at least €40 in books. An order may use more than one parcel, under the conditions shown in the summary.',
      ],
      [
        'How do I follow an order?',
        'Use the private link emailed to you or recover access using your email and reference. Postal tracking is shown only when the service used provides it.',
      ],
      [
        'Payment is still pending',
        'Returning from Stripe does not itself confirm payment. Check your order and contact us before paying again if you are unsure.',
      ],
      [
        'I have an earlier church collection order',
        'Earlier orders retain their access and the conditions shown when they were placed. Use the original link or earlier-order recovery; you do not need to buy again.',
      ],
    ],
    ...legalDraftText.en,
  },
  es: {
    shop: 'Conocer el libro y elegir edición',
    suggestions: 'Sugerir una emoción o libro',
    news: 'Recibir novedades',
    recovery: 'Recuperar acceso a un pedido de la tienda',
    legacyRecovery: 'Recuperar un pedido anterior con recogida',
    partnersLead: 'Comparta historias que ayudan a las familias a hablar del corazón y la fe.',
    partners: [
      [
        'Lectura en comunidad',
        'Las iglesias pueden presentar el libro a las familias, organizar lecturas y compartir la página de NerLev.',
      ],
      [
        'Pedidos y entrega',
        'La tienda actual envía libros por correo a Portugal, incluidas las islas. La recogida en una iglesia solo existe cuando se haya acordado expresamente para un pedido; no es una opción automática de la tienda postal.',
      ],
      [
        'Hablar de una colaboración',
        'Envíenos el nombre de la iglesia, localidad e idea por email o WhatsApp. Condiciones de grupo, descuentos, comisiones y puntos de recogida requieren un acuerdo propio.',
      ],
    ],
    helpLead:
      'Contacte con nosotros sobre libros, pedidos y lectura en familia. Para un pedido existente, indique la referencia; no publique datos de tarjeta ni su enlace privado.',
    faq: [
      [
        '¿Dónde entregan?',
        'La tienda postal atiende Portugal continental, Azores y Madeira. Para otros países, elija edición y país en la página de compra; podrá abrir directamente una edición Amazon verificada sin indicar nombre ni email. Recibir novedades es opcional e independiente de ese acceso.',
      ],
      [
        '¿Cuándo se envía?',
        'Los ejemplares en stock se expiden en un máximo de cinco días hábiles tras confirmar el pago. Es el plazo de expedición, no el de entrega postal.',
      ],
      [
        '¿Cuánto cuesta el envío?',
        'El carrito muestra los portes y el total antes de pagar. El envío es gratuito desde €40 en libros. Un pedido puede dividirse en varios paquetes según el resumen presentado.',
      ],
      [
        '¿Cómo consulto mi pedido?',
        'Use el enlace privado enviado por email o recupere el acceso con email y referencia. El seguimiento postal solo aparece cuando lo ofrece el servicio utilizado.',
      ],
      [
        'El pago sigue pendiente',
        'Volver de Stripe no confirma por sí solo el pago. Consulte el pedido y contacte con nosotros antes de pagar de nuevo si tiene dudas.',
      ],
      [
        'Tengo un pedido anterior para recoger en una iglesia',
        'Los pedidos anteriores conservan acceso y condiciones. Use el enlace original o la recuperación de pedidos anteriores; no necesita comprar de nuevo.',
      ],
    ],
    ...legalDraftText.es,
  },
  fr: {
    shop: 'Découvrir le livre et choisir une édition',
    suggestions: 'Suggérer une émotion ou un livre',
    news: 'Recevoir les actualités',
    recovery: 'Récupérer l’accès à une commande boutique',
    legacyRecovery: 'Récupérer une ancienne commande avec retrait',
    partnersLead: 'Partagez des histoires qui aident les familles à parler du cœur et de la foi.',
    partners: [
      [
        'Lire en communauté',
        'Les églises peuvent présenter le livre aux familles, organiser des lectures et partager la page NerLev.',
      ],
      [
        'Commandes et livraison',
        'La boutique actuelle envoie les livres par la poste au Portugal, îles comprises. Un retrait en église existe seulement lorsqu’il est expressément convenu pour une commande ; ce n’est pas une option automatique de la boutique postale.',
      ],
      [
        'Parler d’un partenariat',
        'Envoyez le nom de l’église, sa localité et votre idée par email ou WhatsApp. Conditions de groupe, remises, commissions et points de retrait nécessitent un accord distinct.',
      ],
    ],
    helpLead:
      'Contactez-nous pour les livres, commandes et lectures en famille. Pour une commande existante, indiquez sa référence ; ne publiez ni données de carte ni lien privé.',
    faq: [
      [
        'Où livrez-vous ?',
        'La boutique postale dessert le Portugal continental, les Açores et Madère. Pour les autres pays, choisissez l’édition et le pays sur la page d’achat ; une édition Amazon vérifiée peut être ouverte directement, sans nom ni email. Les actualités sont facultatives et distinctes de cet accès.',
      ],
      [
        'Quand la commande est-elle expédiée ?',
        'Les exemplaires en stock sont expédiés sous cinq jours ouvrés après confirmation du paiement. Il s’agit du délai d’expédition, non du délai postal.',
      ],
      [
        'Quels sont les frais de livraison ?',
        'Le panier présente les frais et le total avant le paiement. La livraison est gratuite à partir de 40 € de livres. Une commande peut comprendre plusieurs colis selon le récapitulatif présenté.',
      ],
      [
        'Comment suivre ma commande ?',
        'Utilisez le lien privé reçu par email ou récupérez l’accès avec email et référence. Le suivi postal est affiché uniquement si le service utilisé le prévoit.',
      ],
      [
        'Le paiement est toujours en attente',
        'Revenir de Stripe ne confirme pas à lui seul le paiement. Consultez la commande et contactez-nous avant de payer à nouveau en cas de doute.',
      ],
      [
        'J’ai une ancienne commande à retirer en église',
        'Les commandes antérieures conservent leur accès et leurs conditions. Utilisez le lien original ou la récupération des anciennes commandes ; aucun nouvel achat n’est nécessaire.',
      ],
    ],
    ...legalDraftText.fr,
  },
}
