import type { Locale } from '@/lib/i18n/routing'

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
        'A compra na loja postal destina-se a Portugal continental, Açores e Madeira. Para outros países, escolha a edição e o país na página de compra; quando houver um destino verificado, poderá continuar para a Amazon após indicar nome e email.',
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
    termsLead: 'Informações de preparação da loja postal da NerLev.',
    privacyLead:
      'Como a NerLev trata dados de encomendas, acesso à Amazon, novidades e pedidos de contacto.',
    legalPending:
      'As condições finais de compra ainda estão em revisão. A cobrança permanece indisponível até à publicação e validação das condições aplicáveis.',
    terms: [
      [
        'Livro e edição',
        'O lançamento atual é Quando tenho medo — Uma história de Davi (B01). A edição em português custa €10 por exemplar. O carrinho identifica a língua física do livro, a quantidade, o subtotal, os portes e o total antes de pagar.',
      ],
      [
        'Pagamento',
        'O pagamento da loja é processado pelo Stripe por cartão. A encomenda só apresenta pagamento confirmado depois da validação do processador. Não volte a pagar enquanto o estado estiver pendente sem consultar o pedido ou o atendimento.',
      ],
      [
        'Entrega em Portugal',
        'A loja postal envia para Portugal continental, Açores e Madeira. Exemplares em stock são expedidos em até cinco dias úteis após confirmação do pagamento; o transporte tem prazo próprio e não há promessa de entrega até uma data festiva. Se um produto for apresentado como pré-venda, a previsão própria será indicada antes da compra.',
      ],
      [
        'Portes e remessas',
        'Os portes calculados são apresentados no carrinho. São gratuitos quando o subtotal de livros da encomenda atingir €40. O pedido pode ser dividido em remessas; a composição e os valores são apresentados antes do pagamento. Rastreio só é disponibilizado quando existir na modalidade efetivamente usada.',
      ],
      [
        'Compras noutros países',
        'A venda postal da NerLev está limitada a Portugal. Para outros países, a página de compra recolhe nome, email e a edição procurada antes de abrir um destino Amazon verificado. O preço, o pagamento, a disponibilidade e a entrega dessa compra são tratados pela Amazon.',
      ],
      [
        'Novidades e sugestões',
        'Subscrever novidades é opcional e separado da compra ou do acesso à Amazon. A inscrição exige confirmação por email e pode ser cancelada pelo link nas mensagens. Enviar uma sugestão não reserva nem encomenda um livro.',
      ],
      [
        'Condições ainda por fechar',
        'As condições finais de cancelamento, devolução, reembolso, faturação e tratamento fiscal precisam de ser concluídas antes da abertura da cobrança. Esta página não fixa uma política de devoluções nem substitui as condições finais.',
      ],
      [
        'Pedidos anteriores',
        'Pedidos já existentes de campanhas com levantamento conservam o link privado e as condições apresentadas nessa encomenda. A nova loja postal não altera esses pedidos.',
      ],
    ],
    privacy: [
      [
        'Compras e entrega postal',
        'Usamos nome e email do adulto, morada de entrega, telefone quando indicado, edição, quantidades e estado do pedido para tratar a compra, a expedição e o atendimento. Os dados necessários à distribuição são usados no envio postal. O Stripe processa o pagamento; os formulários da NerLev não recolhem números de cartão.',
      ],
      [
        'Acesso à Amazon',
        'Antes de abrir uma ligação Amazon, guardamos nome, email, país e edição procurada para registar esse pedido de acesso. Não é uma compra na NerLev. A autorização de marketing é opcional e não condiciona o acesso.',
      ],
      [
        'Novidades por email',
        'A opção de novidades começa desmarcada. Guardamos a escolha, a versão e o texto apresentado e pedimos confirmação por email. Só as inscrições confirmadas entram nos envios de novidades. O link de cancelamento interrompe os envios futuros.',
      ],
      [
        'Informação familiar opcional',
        'Pode indicar o número de filhos e faixas etárias para nos ajudar a compreender os interesses das famílias. Não pedimos nomes de crianças, datas de nascimento ou outros identificadores. Não inclua esses dados nas sugestões ou mensagens.',
      ],
      [
        'Questionário, ajuda e parcerias',
        'O questionário e o envio do seu resultado mantêm as escolhas próprias apresentadas nesse fluxo. Usamos as mensagens de ajuda, sugestões e parceria para analisar e responder à solicitação. Os pedidos anteriores podem conservar os dados necessários ao levantamento que já foi combinado.',
      ],
      [
        'Acesso privado e cookies',
        'O link de um pedido permite consultar dados pessoais dessa encomenda: guarde-o em privado. Cookies necessários guardam escolhas e acessos. A medição opcional depende da sua escolha; páginas privadas, dados de acesso e conteúdo dos formulários ficam fora da medição de navegação.',
      ],
      [
        'Serviços, conservação e pedidos',
        'Serviços de pagamentos, email e armazenamento apoiam estas operações. A informação final sobre prestadores, conservação e transferências será completada antes da abertura da cobrança. Para esclarecer o tratamento ou pedir acesso, correção ou eliminação dos seus dados, contacte o atendimento indicando apenas o necessário para localizar o pedido.',
      ],
    ],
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
        'Postal store purchases are for mainland Portugal, the Azores and Madeira. For other countries, choose an edition and country on the purchase page; a verified Amazon destination can be opened after entering your name and email.',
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
    termsLead: 'Preparation information for the NerLev postal store.',
    privacyLead: 'How NerLev handles order, Amazon access, newsletter and contact information.',
    legalPending:
      'Final purchase terms are still under review. Payments remain unavailable until the applicable terms have been published and validated.',
    terms: [
      [
        'Book and edition',
        'The current launch is When I’m Afraid — A Story of David (B01). The Portuguese edition costs €10 per copy. The cart identifies the physical edition language, quantity, book subtotal, delivery and total before payment.',
      ],
      [
        'Payment',
        'Stripe processes card payments for the store. An order shows payment confirmed only after processor validation. Do not pay again while payment is pending without checking the order or contacting support.',
      ],
      [
        'Delivery in Portugal',
        'The postal store delivers to mainland Portugal, the Azores and Madeira. In-stock copies are dispatched within five business days after payment confirmation; postal transit has a separate time and no festive arrival date is promised. A product offered as a pre-order will show its own estimate before purchase.',
      ],
      [
        'Delivery charges and parcels',
        'Calculated delivery charges are shown in the cart. Delivery is free when the order’s book subtotal reaches €40. Orders may be split into parcels, with their composition and charges shown before payment. Tracking is available only when provided by the service actually used.',
      ],
      [
        'Purchases in other countries',
        'NerLev postal sales are limited to Portugal. For other countries, the purchase page collects a name, email and selected edition before opening a verified Amazon destination. Amazon handles that purchase’s price, payment, availability and delivery.',
      ],
      [
        'News and suggestions',
        'News subscriptions are optional and separate from purchases or Amazon access. A subscription requires email confirmation and can be cancelled using the message link. Sending a suggestion does not reserve or order a book.',
      ],
      [
        'Terms still to be completed',
        'Final cancellation, return, refund, invoicing and tax arrangements must be completed before payments open. This page does not set a returns policy or replace the final terms.',
      ],
      [
        'Earlier orders',
        'Existing collection-campaign orders retain their private link and the terms presented for that order. The new postal store does not change those orders.',
      ],
    ],
    privacy: [
      [
        'Purchases and postal delivery',
        'We use the adult’s name and email, delivery address, optional phone, edition, quantities and order status to handle purchases, dispatch and support. Details needed for distribution are used for postal delivery. Stripe processes payment; NerLev forms do not collect card numbers.',
      ],
      [
        'Amazon access',
        'Before opening an Amazon link, we store your name, email, country and selected edition to record the access request. This is not a NerLev purchase. Marketing permission is optional and is not required for access.',
      ],
      [
        'Email news',
        'The news option starts unchecked. We record your choice and the version and text displayed, and request email confirmation. Only confirmed subscriptions receive news. The unsubscribe link stops future messages.',
      ],
      [
        'Optional family information',
        'You may provide a child count and age bands to help us understand family interests. We do not request children’s names, dates of birth or other identifiers. Do not include them in suggestions or messages.',
      ],
      [
        'Questionnaire, help and partnerships',
        'The questionnaire and delivery of its result retain the choices presented in that flow. We use help messages, suggestions and partnership requests to review and answer them. Earlier orders may retain details needed for agreed collection.',
      ],
      [
        'Private access and cookies',
        'An order link gives access to that order’s personal details: keep it private. Necessary cookies save choices and access. Optional measurement depends on your choice; private pages, access details and form contents are excluded from browsing measurement.',
      ],
      [
        'Services, retention and requests',
        'Payment, email and storage services support these operations. Final provider, retention and transfer information will be completed before payments open. Contact support to ask about processing or request access, correction or deletion, including only what is needed to locate your request.',
      ],
    ],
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
        'La tienda postal atiende Portugal continental, Azores y Madeira. Para otros países, elija edición y país en la página de compra; podrá abrir un destino Amazon verificado tras indicar nombre y email.',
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
    termsLead: 'Información de preparación de la tienda postal de NerLev.',
    privacyLead: 'Cómo NerLev trata los datos de pedidos, acceso a Amazon, novedades y consultas.',
    legalPending:
      'Las condiciones finales siguen en revisión. Los pagos permanecen desactivados hasta publicar y validar las condiciones aplicables.',
    terms: [
      [
        'Libro y edición',
        'El lanzamiento actual es Cuando tengo miedo — Una historia de David (B01). La edición portuguesa cuesta €10 por ejemplar. El carrito identifica idioma físico, cantidad, subtotal de libros, portes y total antes de pagar.',
      ],
      [
        'Pago',
        'Stripe procesa los pagos con tarjeta. El pedido solo muestra pago confirmado tras la validación del procesador. No repita un pago pendiente sin consultar el pedido o contactar con atención al cliente.',
      ],
      [
        'Entrega en Portugal',
        'La tienda postal entrega en Portugal continental, Azores y Madeira. Los ejemplares en stock se expiden en un máximo de cinco días hábiles tras confirmar el pago; el transporte tiene su propio plazo y no se promete llegada para una festividad. Si un producto se ofrece en preventa, mostrará su previsión antes de comprar.',
      ],
      [
        'Portes y paquetes',
        'Los portes calculados aparecen en el carrito y son gratuitos cuando el subtotal de libros alcance €40. El pedido puede dividirse en paquetes, con composición y costes indicados antes del pago. Solo hay seguimiento cuando el servicio usado lo ofrece.',
      ],
      [
        'Compras en otros países',
        'La venta postal NerLev se limita a Portugal. Para otros países, la página recoge nombre, email y edición antes de abrir un destino Amazon verificado. Amazon gestiona precio, pago, disponibilidad y entrega de esa compra.',
      ],
      [
        'Novedades y sugerencias',
        'La suscripción es opcional e independiente de compras o acceso a Amazon. Requiere confirmación por email y puede cancelarse desde las comunicaciones. Una sugerencia no reserva ni compra libros.',
      ],
      [
        'Condiciones por completar',
        'Las condiciones finales de cancelación, devolución, reembolso, facturación y tratamiento fiscal deben completarse antes de abrir los pagos. Esta página no fija una política de devoluciones ni sustituye las condiciones finales.',
      ],
      [
        'Pedidos anteriores',
        'Los pedidos existentes de campañas con recogida conservan su enlace privado y las condiciones presentadas para ese pedido. La nueva tienda postal no los modifica.',
      ],
    ],
    privacy: [
      [
        'Compra y entrega postal',
        'Usamos nombre y email del adulto, dirección, teléfono opcional, edición, cantidades y estado para gestionar compra, envío y atención. Los datos necesarios se utilizan para la distribución postal. Stripe procesa el pago; los formularios NerLev no recogen números de tarjeta.',
      ],
      [
        'Acceso a Amazon',
        'Antes de abrir el enlace guardamos nombre, email, país y edición para registrar la solicitud de acceso. No es una compra NerLev. El consentimiento de marketing es opcional y no condiciona el acceso.',
      ],
      [
        'Novedades por email',
        'La opción empieza desmarcada. Guardamos elección, versión y texto mostrado, y pedimos confirmación por email. Solo las suscripciones confirmadas reciben novedades. El enlace de baja detiene los futuros envíos.',
      ],
      [
        'Información familiar opcional',
        'Puede indicar número de hijos y franjas de edad para conocer los intereses de las familias. No pedimos nombres, fechas de nacimiento ni otros identificadores de menores. No los incluya en sugerencias o mensajes.',
      ],
      [
        'Cuestionario, ayuda y colaboraciones',
        'El cuestionario y su resultado mantienen las elecciones presentadas en ese flujo. Usamos mensajes de ayuda, sugerencias y colaboración para analizarlos y responder. Los pedidos anteriores pueden conservar los datos necesarios para la recogida acordada.',
      ],
      [
        'Acceso privado y cookies',
        'El enlace de un pedido permite consultar sus datos personales: manténgalo privado. Las cookies necesarias guardan elecciones y accesos. La medición opcional depende de su elección; excluye páginas privadas, datos de acceso y contenido de formularios.',
      ],
      [
        'Servicios, conservación y solicitudes',
        'Servicios de pago, email y almacenamiento apoyan estas operaciones. La información final sobre proveedores, conservación y transferencias se completará antes de abrir los pagos. Contacte para consultas o solicitudes de acceso, corrección o eliminación, indicando solo lo necesario para localizar su solicitud.',
      ],
    ],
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
        'La boutique postale dessert le Portugal continental, les Açores et Madère. Pour les autres pays, choisissez l’édition et le pays sur la page d’achat ; un lien Amazon vérifié peut être ouvert après saisie du nom et de l’email.',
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
    termsLead: 'Informations de préparation de la boutique postale NerLev.',
    privacyLead:
      'Comment NerLev traite les données de commandes, accès à Amazon, actualités et demandes.',
    legalPending:
      'Les conditions finales restent en cours de révision. Les paiements demeurent indisponibles jusqu’à leur publication et validation.',
    terms: [
      [
        'Livre et édition',
        'Le lancement actuel est Quand j’ai peur — Une histoire de Davi (B01). L’édition portugaise coûte 10 € par exemplaire. Le panier indique langue physique, quantité, sous-total des livres, livraison et total avant paiement.',
      ],
      [
        'Paiement',
        'Stripe traite les paiements par carte. Une commande affiche un paiement confirmé seulement après validation du prestataire. Ne renouvelez pas un paiement en attente sans consulter la commande ou le service client.',
      ],
      [
        'Livraison au Portugal',
        'La boutique postale livre au Portugal continental, aux Açores et à Madère. Les exemplaires en stock sont expédiés sous cinq jours ouvrés après confirmation du paiement ; le transport a son propre délai, sans promesse de réception pour une fête. Une précommande éventuelle affiche sa prévision avant achat.',
      ],
      [
        'Frais et colis',
        'Le panier présente les frais calculés, gratuits lorsque le sous-total des livres atteint 40 €. La commande peut être divisée en colis, avec composition et frais présentés avant paiement. Le suivi est proposé uniquement si le service utilisé le prévoit.',
      ],
      [
        'Achats dans les autres pays',
        'La vente postale NerLev est limitée au Portugal. Pour les autres pays, la page recueille nom, email et édition avant d’ouvrir un lien Amazon vérifié. Amazon gère prix, paiement, disponibilité et livraison de cet achat.',
      ],
      [
        'Actualités et suggestions',
        'L’inscription aux actualités est facultative et distincte de l’achat ou de l’accès à Amazon. Elle exige une confirmation par email et peut être annulée dans les messages. Une suggestion ne réserve ni ne commande un livre.',
      ],
      [
        'Conditions à compléter',
        'Les conditions finales d’annulation, retour, remboursement, facturation et traitement fiscal doivent être complétées avant l’ouverture des paiements. Cette page ne fixe pas de politique de retour et ne remplace pas les conditions finales.',
      ],
      [
        'Commandes antérieures',
        'Les commandes existantes avec retrait conservent leur lien privé et les conditions présentées pour cette commande. La nouvelle boutique postale ne les modifie pas.',
      ],
    ],
    privacy: [
      [
        'Achat et livraison postale',
        'Nous utilisons nom et email de l’adulte, adresse, téléphone facultatif, édition, quantités et état pour gérer achat, expédition et assistance. Les données nécessaires servent à la distribution postale. Stripe traite le paiement ; les formulaires NerLev ne collectent pas les numéros de carte.',
      ],
      [
        'Accès à Amazon',
        'Avant d’ouvrir un lien, nous conservons nom, email, pays et édition pour enregistrer la demande d’accès. Il ne s’agit pas d’un achat NerLev. L’accord marketing est facultatif et ne conditionne pas l’accès.',
      ],
      [
        'Actualités par email',
        'L’option est initialement décochée. Nous conservons choix, version et texte affiché et demandons confirmation par email. Seules les inscriptions confirmées reçoivent les actualités. Le lien de désinscription arrête les futurs envois.',
      ],
      [
        'Informations familiales facultatives',
        'Vous pouvez indiquer nombre d’enfants et tranches d’âge pour nous aider à comprendre les intérêts des familles. Nous ne demandons ni noms d’enfants, ni dates de naissance, ni autres identifiants. Ne les incluez pas dans les suggestions ou messages.',
      ],
      [
        'Questionnaire, aide et partenariats',
        'Le questionnaire et son résultat conservent les choix présentés dans ce parcours. Les messages d’aide, suggestions et partenariats servent à étudier et répondre à la demande. Les commandes antérieures peuvent conserver les données nécessaires au retrait convenu.',
      ],
      [
        'Accès privé et cookies',
        'Le lien d’une commande donne accès à ses données personnelles : gardez-le privé. Les cookies nécessaires enregistrent choix et accès. La mesure facultative dépend de votre choix et exclut pages privées, données d’accès et contenu des formulaires.',
      ],
      [
        'Services, conservation et demandes',
        'Des services de paiement, email et stockage soutiennent ces opérations. Les informations finales sur prestataires, conservation et transferts seront complétées avant l’ouverture des paiements. Contactez-nous pour toute question ou demande d’accès, correction ou suppression, en indiquant uniquement ce qui est nécessaire.',
      ],
    ],
  },
}
