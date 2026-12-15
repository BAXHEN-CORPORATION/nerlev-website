import type { Locale } from '@/lib/i18n/routing'

type Section = [string, string]
interface LegalDraftText {
  termsLead: string
  privacyLead: string
  legalPending: string
  terms: Section[]
  privacy: Section[]
}

/** Reviewable copy only. Not a published policy version or a commerce activation flag. */
export const legalDraftText: Record<Locale, LegalDraftText> = {
  pt: {
    termsLead: 'Proposta de condições da loja postal NerLev, preparada em 15 de dezembro de 2026.',
    privacyLead:
      'Proposta de informação de privacidade, preparada em 15 de dezembro de 2026. Explica os tratamentos previstos e identifica as verificações ainda necessárias.',
    legalPending:
      'Texto em revisão, sem aprovação final. A cobrança continua indisponível: falta concluir o enquadramento fiscal, a faturação e os elementos legais e de privacidade indicados nesta proposta. Esta preparação não ativa pagamentos nem inscrições de marketing.',
    terms: [
      [
        'Vendedor, livro e edição',
        'A NerLev é um selo da Baxhen, identificada acima. O lançamento é Quando tenho medo — Uma história de Davi (B01); a edição física em português tem o preço anunciado de €10 por exemplar. Confirme a língua física, a quantidade e os dados de entrega no resumo: mudar o idioma do site não muda a edição do livro. A compra deve ser feita por um adulto.',
      ],
      [
        'Preço e confirmação da encomenda',
        'Antes de pagar, o carrinho apresenta o subtotal dos livros, cada remessa, os portes e o total em euros. Uma cotação expirada ou alterada exige nova revisão. O tratamento dos impostos e o documento fiscal aplicável ainda estão em validação; não afirmamos que o comprovativo Stripe seja uma fatura. Nenhuma cobrança será aberta com esta pendência. A disponibilidade é a que o servidor confirmar para a encomenda; adicionar ao carrinho não reserva stock.',
      ],
      [
        'Pagamento e estado do pedido',
        'O pagamento é processado pelo Stripe na sua página de pagamento. Os formulários da NerLev não recolhem números de cartão. O regresso ao site, por si só, não prova pagamento: consulte o estado confirmado do pedido. Se ficar pendente, contacte o atendimento antes de tentar novamente. A referência e o link privado permitem acompanhar a encomenda, mas o email de confirmação e o comprovativo de pagamento não substituem a documentação fiscal que ainda precisa de ser definida.',
      ],
      [
        'Portugal e prazo de expedição',
        'Enviamos para Portugal continental, Açores e Madeira. Os livros em stock são expedidos em até cinco dias úteis após confirmação do pagamento. Expedição não significa entrega nesse prazo: o transporte postal tem prazo próprio e não se garante chegada numa data festiva. Uma futura pré-venda terá previsão específica antes de pagar. Salvo prazo diferente expressamente acordado, a entrega deve ocorrer sem demora injustificada e até 30 dias após o contrato. Em caso de atraso, contacte-nos para aplicar os direitos de entrega e resolução previstos na lei.',
      ],
      [
        'Portes, remessas e transporte',
        'Os portes apresentados na cotação resultam do serviço postal, da embalagem e da componente de preparação. Uma encomenda pode ter remessas distintas; cada uma é apresentada antes do pagamento. Se o subtotal global dos livros atingir €40, todas as remessas dessa encomenda têm portes gratuitos. O valor dos portes não conta para atingir esse limite. O acompanhamento postal só é disponibilizado quando a modalidade usada o oferecer. A ausência de rastreio não retira os seus direitos; o risco de perda ou dano no transporte mantém-se com o vendedor até à receção por si ou por uma pessoa que indique, diferente do transportador.',
      ],
      [
        'Livre resolução em 14 dias',
        'Na compra à distância de um livro físico normal, pode desistir sem indicar motivo nos 14 dias seguidos após a receção. Se os bens da mesma encomenda forem entregues separadamente, o prazo começa na receção do último bem. Comunique uma decisão inequívoca ao email de atendimento, identificando o pedido e a data; não é necessária autorização prévia. Pode usar a declaração: “Comunico que pretendo resolver a compra dos seguintes livros”, acrescentando livros, referência, data da encomenda e da receção, nome e morada. O formulário completo e a necessidade e forma de uma função de livre resolução online ainda estão em validação antes de abrir vendas.',
      ],
      [
        'Devolução após desistência',
        'Depois de comunicar a desistência, devolva os livros no prazo de 14 dias. A proposta é que o consumidor suporte apenas o custo direto do retorno de livros sem defeito, informado antes da compra; defeitos ou erro de envio seguem a regra própria abaixo. A morada operacional de devolução em Portugal ainda precisa de ser validada e publicada antes da abertura: não deve ser confundida com a sede registada do vendedor. Pode examinar o livro como o faria numa loja; não se exige embalagem inviolada. Só poderá responder por desvalorização causada por manuseamento além do necessário para verificar a natureza e as características do livro.',
      ],
      [
        'Reembolso por livre resolução',
        'Ao resolver a totalidade da compra, tem direito ao reembolso do valor pago, incluindo os portes da entrega normal efetivamente pagos. Não há obrigação de reembolsar o suplemento de uma modalidade mais cara que tenha escolhido. O reembolso é efetuado até 14 dias após a comunicação, pelo mesmo meio de pagamento, salvo acordo expresso sem custos para si. Podemos retê-lo até receber os livros ou prova do envio, consoante o que ocorrer primeiro, exceto se nos propusermos recolhê-los. O cancelamento e o reembolso são tratados pelo atendimento; não existe nesta proposta uma promessa de execução automática no site.',
      ],
      [
        'Livro danificado, incorreto ou não conforme',
        'Se receber um livro errado, danificado ou com defeito, contacte-nos com a referência e a descrição do problema; uma fotografia pode ajudar, mas não retira outros meios de prova. A garantia legal dos bens móveis novos abrange faltas de conformidade manifestadas em três anos após a entrega; as dos primeiros dois anos presumem-se existentes na entrega, nos termos legais. Pode exigir os meios legais de reposição da conformidade, redução do preço ou resolução, conforme os requisitos aplicáveis. Nos primeiros 30 dias, uma falta de conformidade permite pedir substituição imediata ou resolução. A solução de um defeito não deve gerar custos de transporte, materiais ou trabalho para o consumidor.',
      ],
      [
        'Dúvidas, cancelamentos e reclamações',
        'Use o email ou WhatsApp de atendimento indicado acima para problemas de pagamento, atraso, cancelamento ou reclamação. Indique a referência, sem enviar dados de cartão ou divulgar o link privado. Estes contactos não limitam o recurso às autoridades competentes nem os direitos obrigatórios do consumidor. A identificação dos mecanismos de reclamação e resolução alternativa aplicáveis à operação ainda tem de ser concluída; não afirmamos adesão a um centro de arbitragem sem confirmação.',
      ],
      [
        'Amazon, novidades e pedidos anteriores',
        'Fora de Portugal, só apresentamos destinos Amazon verificados para o país e a edição. Antes do acesso, o formulário pede nome e email, como descrito na proposta de privacidade; não se trata de uma encomenda na NerLev. O vendedor indicado na Amazon e as condições dessa plataforma regem a compra aí realizada. Novidades são opcionais, separadas e dependem de confirmação por email; uma sugestão não reserva nem encomenda livros. Pedidos anteriores com levantamento mantêm as condições apresentadas nessa encomenda.',
      ],
    ],
    privacy: [
      [
        'Responsável e contacto',
        'A entidade Baxhen identificada acima é a responsável pelo tratamento dos dados recolhidos pela NerLev para as finalidades aqui descritas. Pode contactar baxhentech@gmail.com para assuntos de privacidade e exercício de direitos. A identificação de eventual representante na União Europeia e a necessidade de outras funções de proteção de dados ainda estão a ser avaliadas; não apresentamos uma nomeação como concluída.',
      ],
      [
        'Encomenda, pagamento e entrega',
        'Tratamos nome e email do adulto, morada, telefone se indicado, livros, quantidades, valores, referências e estados de pagamento e envio para preparar a compra pedida, executar a encomenda e prestar assistência. O fundamento previsto é a execução do contrato ou diligências pré-contratuais solicitadas. Os dados estritamente necessários a obrigações fiscais serão tratados com esse fundamento legal depois de confirmado o enquadramento. O Stripe recebe os dados de pagamento na sua página; a NerLev recebe identificadores e estados da operação, não o número completo do cartão.',
      ],
      [
        'Pedido de acesso à Amazon',
        'O fluxo internacional regista nome, email, país, idioma, edição procurada e data antes de disponibilizar um destino verificado. O nome e o email são campos obrigatórios deste fluxo; recusar novidades não impede o acesso. Este registo não é necessário para comprar diretamente na Amazon e não é apresentado como consentimento de marketing nem como contrato de venda NerLev. A necessidade, a proporcionalidade e o fundamento próprio deste registo obrigatório ainda exigem validação antes da sua ativação. Ao sair para a Amazon, aplicam-se também as informações de privacidade dessa plataforma.',
      ],
      [
        'Novidades com consentimento separado',
        'Só usamos o email para novidades sobre livros, lançamentos e emoções se escolher a opção própria, inicialmente desmarcada, e confirmar a inscrição pelo email recebido. Guardamos a escolha, a finalidade, o idioma, a data e a versão e texto apresentados para demonstrar o consentimento. Pode retirá-lo pelo link de cancelamento, sem afetar a licitude do tratamento anterior. O cancelamento interrompe os envios futuros de novidades, incluindo as tarefas pendentes abrangidas; não apaga uma encomenda nem impede mensagens necessárias ao seu cumprimento.',
      ],
      [
        'Sugestões, contacto e informação familiar',
        'Usamos as mensagens de ajuda, sugestões e parceria e os respetivos contactos para analisar e responder à solicitação. Diligências sobre uma compra pedida têm fundamento pré-contratual; o fundamento e a avaliação de interesse legítimo das restantes solicitações serão documentados antes de ativar a recolha. O número de filhos e as faixas etárias são opcionais e servem para conhecer interesses das famílias; a sua base e necessidade também estão em revisão. Os formulários destinam-se a adultos: não pedimos nomes de crianças, datas de nascimento ou outros identificadores. Não inclua dados de saúde, religião pessoal ou outras informações sensíveis em texto livre.',
      ],
      [
        'Questionário e campanhas anteriores',
        'O questionário e o envio do resultado têm as escolhas e informações próprias do respetivo fluxo. Não trate a participação como autorização para novidades da loja. As respostas e o resultado apoiam uma sugestão editorial, sem diagnóstico ou decisão com efeitos jurídicos. Os pedidos antigos com levantamento podem conservar os dados necessários ao cumprimento e ao apoio dessa encomenda. Os registos históricos não recebem retroativamente uma versão nova de consentimento.',
      ],
      [
        'Serviços que apoiam a operação',
        'Usamos Supabase para a base de dados, Netlify para alojamento e execução do site, Resend para envio de emails e Stripe para pagamentos. O Payload é o software do painel de gestão restrito da NerLev, executado na infraestrutura da operação. Para expedir, são comunicados ao operador postal CTT os dados necessários à distribuição. Se contactar por email ou WhatsApp, as mensagens passam também por Google/Gmail ou WhatsApp/Meta, conforme o canal escolhido. Alguns serviços, como o Stripe em certas atividades, têm responsabilidades próprias descritas nas suas políticas. Os papéis contratuais, acessos, dados necessários e acordos de tratamento de cada conta ainda precisam de validação.',
      ],
      [
        'Cookies, carrinho e acesso privado',
        'Os cookies necessários guardam o país escolhido (até um ano) e o acesso privado a pedidos da loja (até 180 dias; pedidos antigos, até 90 dias). O carrinho guarda no armazenamento local do navegador apenas códigos de edição e quantidades, sem nome, email ou morada; pode removê-lo esvaziando o carrinho ou limpando os dados do site. A escolha de medição fica num cookie até 180 dias. Pode gerir ou apagar estes elementos no navegador; isso pode terminar acessos e escolhas. O link privado de um pedido permite consultar dados pessoais: não o partilhe publicamente.',
      ],
      [
        'Medição opcional e segurança',
        'Quando configurada, a medição de navegação usa PostHog apenas após a sua autorização, alterável em “Preferências de cookies”. A configuração atual envia visualizações de páginas públicas admitidas, sem parâmetros do endereço, conteúdo de formulários, gravação de sessão ou captura automática de cliques; exclui páginas privadas. A recusa não impede ler ou comprar. O alojamento e os serviços podem tratar metadados técnicos, incluindo endereço IP, para operar e proteger o serviço.',
      ],
      [
        'Países de tratamento e transferências',
        'O vendedor está estabelecido no Brasil e os serviços indicados podem envolver tratamento fora do Espaço Económico Europeu. Não declaramos que todos os dados ficam na União Europeia. Antes da ativação dos fluxos, falta confirmar e informar as regiões, destinatários e mecanismos aplicáveis a cada conta e subcontratante, como uma decisão de adequação ou garantias contratuais quando necessárias. Uma política pública de um prestador, por si só, não prova que os acordos e a configuração desta operação estejam concluídos.',
      ],
      [
        'Conservação e eliminação',
        'Os critérios propostos são a duração necessária ao pedido ou contacto, às garantias, à prova do consentimento, à segurança e às obrigações legais que forem apuradas. Os prazos exatos por categoria ainda precisam de validação fiscal e operacional e serão publicados antes de ativar os fluxos correspondentes. A expiração de um cookie, de um link ou de uma cotação não significa eliminação dos registos da base de dados. Não existe uma promessa de apagamento automático: os pedidos de eliminação são analisados, respeitando obrigações legais e defesa de direitos.',
      ],
      [
        'Os seus direitos',
        'Nos termos aplicáveis, pode pedir acesso e cópia, retificação, apagamento, limitação, portabilidade, opor-se a tratamentos baseados em interesse legítimo e retirar consentimento. A oposição ao marketing é respeitada sem necessidade de justificar. Contacte o email acima com informação suficiente para localizar o registo; só pediremos prova adicional de identidade quando necessária e proporcional. A resposta é devida, em regra, num mês; se houver prorrogação legal, comunicamos a razão dentro do prazo inicial. Pode apresentar reclamação à CNPD ou à autoridade de controlo competente, sem ter de renunciar a outros meios de recurso.',
      ],
    ],
  },
  en: {
    termsLead: 'Proposed NerLev postal store terms, prepared on 15 December 2026.',
    privacyLead:
      'Proposed privacy information, prepared on 15 December 2026. It explains the intended processing and identifies checks still required.',
    legalPending:
      'Draft under review, without final approval. Payments remain unavailable: tax arrangements, invoicing and the legal and privacy matters identified in this proposal must be completed. Preparing this text does not activate payments or marketing subscriptions.',
    terms: [
      [
        'Seller, book and edition',
        'NerLev is a Baxhen imprint, identified above. The launch is When I’m Afraid — A Story of David (B01); the Portuguese physical edition has an advertised price of €10 per copy. Check the physical book language, quantity and delivery details in the summary: changing the website language does not change the book edition. An adult must place the purchase.',
      ],
      [
        'Price and order confirmation',
        'Before payment, the cart shows the book subtotal, each shipment, delivery charges and the total in euros. An expired or changed quote requires a new review. Tax treatment and the applicable fiscal document are still being checked; we do not claim a Stripe payment receipt is an invoice. Payments will not open with this unresolved. Availability is what the server confirms for an order; adding a book to the cart does not reserve stock.',
      ],
      [
        'Payment and order status',
        'Stripe processes payment on its payment page. NerLev forms do not collect card numbers. Returning to the site does not itself prove payment: check the confirmed order status. If it remains pending, contact support before trying again. The reference and private link let you follow the order, but the confirmation email and payment receipt do not replace the fiscal documentation still to be defined.',
      ],
      [
        'Portugal and dispatch time',
        'We ship to mainland Portugal, the Azores and Madeira. In-stock books are dispatched within five business days after payment confirmation. Dispatch does not mean delivery within that period: postal transit has a separate time, and arrival for a festive date is not guaranteed. A future pre-order will show its own estimate before payment. Unless a different period is expressly agreed, delivery must occur without undue delay and within 30 days of the contract. Contact us about delays so that statutory delivery and cancellation rights can be applied.',
      ],
      [
        'Delivery charges, shipments and transport',
        'Quoted delivery charges reflect the postal service, packaging and preparation component. An order may have separate shipments, each shown before payment. When the whole order’s book subtotal reaches €40, all its shipments have free delivery. Delivery charges do not count towards that threshold. Postal tracking is available only if the service used provides it. Lack of tracking does not remove your rights; the seller bears the risk of loss or damage in transit until you, or a person you designate other than the carrier, receive the goods.',
      ],
      [
        'Withdrawal within 14 days',
        'For a distance purchase of an ordinary physical book, you may withdraw without giving a reason within 14 calendar days of receipt. If goods in the same order are delivered separately, the period starts on receipt of the last good. Email support an unambiguous decision identifying the order and date; prior approval is not needed. You may write “I wish to withdraw from the purchase of the following books”, adding the books, reference, order and receipt dates, name and address. The complete form and the need for and form of an online withdrawal function are still being validated before sales open.',
      ],
      [
        'Returning books after withdrawal',
        'Return the books within 14 days after notifying withdrawal. The proposal is that the consumer pays only the direct return cost for books without a defect, disclosed before purchase; defects and dispatch errors follow the separate rule below. An operational returns address in Portugal still needs to be validated and published before opening; it must not be confused with the seller’s registered office. You may examine a book as you would in a shop; sealed packaging is not required. You may be responsible only for diminished value caused by handling beyond what is needed to establish the book’s nature and characteristics.',
      ],
      [
        'Withdrawal refunds',
        'Withdrawing from the whole purchase entitles you to a refund of the amount paid, including standard outbound delivery charges actually paid. Any supplement for a more expensive delivery method you selected need not be refunded. Refunds are made within 14 days of notification through the same payment method, unless expressly agreed otherwise without cost to you. We may withhold the refund until receiving the books or proof of dispatch, whichever comes first, unless we offer to collect them. Support handles cancellation and refunds; this proposal does not promise automatic processing on the website.',
      ],
      [
        'Damaged, incorrect or non-conforming books',
        'If a book is wrong, damaged or defective, contact us with the reference and a description; a photo can help but does not exclude other evidence. The statutory guarantee for new movable goods covers non-conformity appearing within three years after delivery; faults appearing in the first two years are presumed to have existed at delivery under the law. You may claim the statutory remedies of restoring conformity, reducing the price or ending the contract, subject to the applicable requirements. Non-conformity appearing in the first 30 days allows immediate replacement or contract termination. Remedying a defect must not impose transport, materials or labour costs on the consumer.',
      ],
      [
        'Questions, cancellations and complaints',
        'Use the support email or WhatsApp above for payment problems, delays, cancellations or complaints. Provide the reference without sending card details or disclosing the private link. These channels do not limit access to competent authorities or mandatory consumer rights. The applicable complaint and alternative dispute resolution arrangements still need to be identified; we do not claim membership of an arbitration centre without confirmation.',
      ],
      [
        'Amazon, news and earlier orders',
        'Outside Portugal, we show only Amazon destinations verified for the country and edition. Before access, the form requests a name and email as described in the proposed privacy information; it is not a NerLev order. The seller identified on Amazon and that platform’s terms govern the purchase there. News is optional, separate and requires email confirmation; a suggestion does not reserve or order books. Earlier collection orders retain the terms presented for that order.',
      ],
    ],
    privacy: [
      [
        'Controller and contact',
        'The Baxhen entity identified above is the controller of personal data collected by NerLev for the purposes described here. Contact baxhentech@gmail.com about privacy or to exercise rights. Whether an EU representative or other data protection roles are needed is still being assessed; no appointment is presented as completed.',
      ],
      [
        'Order, payment and delivery',
        'We process the adult’s name and email, address, optional phone, books, quantities, amounts, references and payment and shipment status to prepare a requested purchase, fulfil the order and provide support. The intended basis is performance of a contract or requested pre-contractual steps. Data strictly needed for tax duties will be processed on that legal basis after the applicable arrangements are confirmed. Stripe receives payment information on its page; NerLev receives transaction identifiers and status, not the full card number.',
      ],
      [
        'Amazon access requests',
        'The international flow records name, email, country, language, selected edition and date before providing a verified destination. Name and email are required in this flow; refusing news does not prevent access. This record is not needed to buy directly on Amazon and is not presented as marketing consent or a NerLev sales contract. Its necessity, proportionality and separate lawful basis still require validation before activation. Amazon’s own privacy information also applies when you leave for its platform.',
      ],
      [
        'News with separate consent',
        'We use your email for news about books, releases and emotions only if you choose the initially unchecked option and confirm using the email received. We record your choice, purpose, language, date and the displayed version and text as evidence of consent. Withdraw through the unsubscribe link without affecting the lawfulness of earlier processing. Cancellation stops future news, including the pending tasks it covers; it does not erase an order or stop messages needed to fulfil it.',
      ],
      [
        'Suggestions, contact and family information',
        'We use help messages, suggestions, partnership requests and their contact details to review and answer them. Requested purchase enquiries have a pre-contractual basis; the basis and legitimate-interest assessment for other requests will be documented before collection is activated. Child counts and age bands are optional and help us understand family interests; their basis and necessity are also under review. Forms are intended for adults: we do not request children’s names, dates of birth or other identifiers. Do not include health information, personal religious beliefs or other sensitive information in free text.',
      ],
      [
        'Questionnaire and earlier campaigns',
        'The questionnaire and delivery of its result have the choices and information shown in that flow. Participation is not permission to receive store news. Answers and results support an editorial suggestion, without diagnosis or a decision producing legal effects. Earlier collection orders may retain details needed to fulfil and support that order. Historical records are not retrospectively assigned a new consent version.',
      ],
      [
        'Services supporting the operation',
        'We use Supabase for the database, Netlify to host and run the website, Resend for email and Stripe for payment. Payload is the software for NerLev’s restricted management panel, run on the operation’s infrastructure. CTT receives the details needed for postal delivery. Email or WhatsApp messages also pass through Google/Gmail or WhatsApp/Meta, depending on your chosen channel. Some services, such as Stripe for certain activities, have their own responsibilities described in their policies. Each account’s contractual roles, access, necessary data and processing agreements still need validation.',
      ],
      [
        'Cookies, cart and private access',
        'Necessary cookies keep the selected country for up to one year and private store order access for up to 180 days; earlier orders use up to 90 days. The browser’s local storage keeps only edition codes and quantities for the cart, without name, email or address; remove them by emptying the cart or clearing site data. A cookie keeps your measurement choice for up to 180 days. Browser controls can manage or delete these items, which may end access or reset choices. An order’s private link reveals personal details: do not share it publicly.',
      ],
      [
        'Optional measurement and security',
        'When configured, browsing measurement uses PostHog only after permission, which you can change in “Cookie preferences”. The current configuration sends permitted public page views without address query parameters, form contents, session recordings or automatic click capture; private pages are excluded. Declining does not stop reading or buying. Hosting and service providers may process technical metadata, including IP addresses, to operate and protect the service.',
      ],
      [
        'Processing countries and transfers',
        'The seller is established in Brazil, and the named services may involve processing outside the European Economic Area. We do not state that all data remains in the European Union. Before activating these flows, each account and subprocessor’s regions, recipients and applicable transfer mechanisms still need to be confirmed and disclosed, such as an adequacy decision or contractual safeguards where needed. A provider’s public policy alone does not establish that this operation’s agreements and configuration are complete.',
      ],
      [
        'Retention and erasure',
        'The proposed criteria are the time needed for an order or contact, guarantees, consent evidence, security and the legal duties that are identified. Exact periods by category still require tax and operational validation and will be published before the relevant flows are activated. Expiry of a cookie, link or quote does not mean deletion of database records. Automatic erasure is not promised: deletion requests are assessed while respecting legal obligations and the defence of rights.',
      ],
      [
        'Your rights',
        'Where applicable, you may request access and a copy, correction, erasure, restriction and portability, object to legitimate-interest processing and withdraw consent. Marketing objections are respected without a reason being needed. Email us with enough information to locate the record; additional identity evidence is requested only when necessary and proportionate. A response is normally due within one month; any lawful extension and its reason will be notified within the initial period. You may complain to CNPD or the competent supervisory authority without giving up other remedies.',
      ],
    ],
  },
  es: {
    termsLead:
      'Propuesta de condiciones de la tienda postal NerLev, preparada el 15 de diciembre de 2026.',
    privacyLead:
      'Propuesta de información de privacidad, preparada el 15 de diciembre de 2026. Explica los tratamientos previstos e identifica las comprobaciones pendientes.',
    legalPending:
      'Texto en revisión, sin aprobación final. Los pagos siguen desactivados: faltan el encuadre fiscal, la facturación y los elementos legales y de privacidad indicados en esta propuesta. Preparar este texto no activa pagos ni suscripciones de marketing.',
    terms: [
      [
        'Vendedor, libro y edición',
        'NerLev es un sello de Baxhen, identificada arriba. El lanzamiento es Cuando tengo miedo — Una historia de David (B01); la edición física portuguesa tiene un precio anunciado de 10 € por ejemplar. Compruebe idioma físico, cantidad y datos de entrega en el resumen: cambiar el idioma de la web no cambia la edición del libro. La compra debe hacerla un adulto.',
      ],
      [
        'Precio y confirmación del pedido',
        'Antes del pago, el carrito muestra subtotal de libros, cada remesa, portes y total en euros. Una cotización caducada o modificada exige revisarla de nuevo. El tratamiento fiscal y el documento aplicable siguen en validación; no afirmamos que el recibo de Stripe sea una factura. No se abrirán los pagos con esta cuestión pendiente. La disponibilidad es la confirmada por el servidor para el pedido; añadir al carrito no reserva existencias.',
      ],
      [
        'Pago y estado del pedido',
        'Stripe procesa el pago en su página. Los formularios NerLev no recogen números de tarjeta. Volver a la web no demuestra por sí solo el pago: consulte el estado confirmado del pedido. Si sigue pendiente, contacte antes de intentarlo otra vez. La referencia y el enlace privado permiten consultar el pedido, pero el email de confirmación y el recibo de pago no sustituyen la documentación fiscal aún por definir.',
      ],
      [
        'Portugal y plazo de expedición',
        'Enviamos a Portugal continental, Azores y Madeira. Los libros en stock se expiden en un máximo de cinco días hábiles tras confirmar el pago. No significa entrega en ese plazo: el transporte postal tiene un plazo propio y no se garantiza la llegada para una festividad. Una futura preventa mostrará su previsión antes del pago. Salvo plazo distinto acordado expresamente, la entrega debe realizarse sin demora injustificada y en un máximo de 30 días desde el contrato. Contacte por retrasos para aplicar los derechos legales de entrega y resolución.',
      ],
      [
        'Portes, remesas y transporte',
        'Los portes cotizados resultan del servicio postal, embalaje y componente de preparación. El pedido puede dividirse en remesas, mostradas antes de pagar. Si el subtotal global de libros alcanza 40 €, todas las remesas de ese pedido tienen portes gratuitos. Los portes no cuentan para alcanzar ese límite. Solo se ofrece seguimiento cuando lo incluye la modalidad utilizada. La falta de seguimiento no elimina derechos; el vendedor asume el riesgo de pérdida o daño hasta que usted, o una persona designada distinta del transportista, reciba los bienes.',
      ],
      [
        'Desistimiento en 14 días',
        'En una compra a distancia de un libro físico normal puede desistir sin justificarlo en los 14 días naturales posteriores a la recepción. Si los bienes del mismo pedido llegan por separado, el plazo empieza al recibir el último. Comunique una decisión inequívoca al email de atención, con pedido y fecha; no necesita autorización previa. Puede escribir “Comunico que deseo desistir de la compra de los siguientes libros”, indicando libros, referencia, fechas de pedido y recepción, nombre y dirección. El formulario completo y la necesidad y forma de una función online de desistimiento siguen en validación antes de abrir las ventas.',
      ],
      [
        'Devolución tras desistir',
        'Devuelva los libros en los 14 días siguientes a comunicar el desistimiento. La propuesta es que el consumidor pague solo el coste directo de devolver libros sin defecto, informado antes de comprar; los defectos y errores de envío siguen la regla propia de abajo. La dirección operativa de devolución en Portugal aún debe validarse y publicarse antes de abrir; no debe confundirse con la sede registrada del vendedor. Puede examinar el libro como en una tienda; no se exige embalaje precintado. Solo podrá responder de una pérdida de valor por una manipulación mayor de la necesaria para comprobar la naturaleza y las características del libro.',
      ],
      [
        'Reembolso por desistimiento',
        'Al desistir de toda la compra tiene derecho al reembolso de lo pagado, incluidos los portes de entrega normal efectivamente abonados. No es obligatorio devolver el suplemento de una modalidad más cara que haya elegido. Se reembolsa en un máximo de 14 días desde la comunicación, por el mismo medio de pago, salvo acuerdo expreso sin coste para usted. Podemos retener el reembolso hasta recibir los libros o la prueba de envío, lo que ocurra primero, salvo que ofrezcamos recogerlos. Atención al cliente gestiona cancelaciones y reembolsos; esta propuesta no promete ejecución automática en la web.',
      ],
      [
        'Libro dañado, incorrecto o no conforme',
        'Si recibe un libro equivocado, dañado o defectuoso, contacte con referencia y descripción; una foto puede ayudar sin excluir otras pruebas. La garantía legal de bienes muebles nuevos cubre faltas de conformidad manifestadas en los tres años posteriores a la entrega; las de los primeros dos años se presumen existentes al entregar, según la ley. Puede reclamar los remedios legales de restitución de la conformidad, reducción del precio o resolución, con sus requisitos. Si la falta aparece en los primeros 30 días, puede pedir sustitución inmediata o resolución. Resolver un defecto no debe imponer al consumidor costes de transporte, materiales o trabajo.',
      ],
      [
        'Consultas, cancelaciones y reclamaciones',
        'Use el email o WhatsApp de atención indicados arriba para pagos, retrasos, cancelaciones o reclamaciones. Indique la referencia sin enviar datos de tarjeta ni divulgar el enlace privado. Estos canales no limitan el acceso a autoridades competentes ni los derechos obligatorios del consumidor. Aún deben identificarse los mecanismos de reclamación y resolución alternativa aplicables; no afirmamos adhesión a un centro de arbitraje sin confirmación.',
      ],
      [
        'Amazon, novedades y pedidos anteriores',
        'Fuera de Portugal solo mostramos destinos Amazon verificados para país y edición. Antes del acceso, el formulario pide nombre y email según la propuesta de privacidad; no es un pedido NerLev. La compra allí se rige por el vendedor identificado en Amazon y las condiciones de esa plataforma. Las novedades son opcionales, separadas y requieren confirmar el email; una sugerencia no reserva ni compra libros. Los pedidos anteriores con recogida conservan las condiciones presentadas para ese pedido.',
      ],
    ],
    privacy: [
      [
        'Responsable y contacto',
        'La entidad Baxhen identificada arriba es la responsable de los datos recogidos por NerLev para los fines descritos aquí. Puede contactar con baxhentech@gmail.com para privacidad y ejercicio de derechos. Se sigue evaluando la necesidad de representante en la Unión Europea u otras funciones de protección de datos; no presentamos un nombramiento como concluido.',
      ],
      [
        'Pedido, pago y entrega',
        'Tratamos nombre y email del adulto, dirección, teléfono opcional, libros, cantidades, importes, referencias y estados de pago y envío para preparar una compra solicitada, cumplir el pedido y atender consultas. La base prevista es la ejecución del contrato o las actuaciones precontractuales solicitadas. Los datos estrictamente necesarios para obligaciones fiscales se tratarán sobre esa base legal tras confirmar el encuadre. Stripe recibe la información de pago en su página; NerLev recibe identificadores y estados, no el número completo de tarjeta.',
      ],
      [
        'Solicitud de acceso a Amazon',
        'El flujo internacional registra nombre, email, país, idioma, edición y fecha antes de facilitar un destino verificado. Nombre y email son obligatorios en este flujo; rechazar novedades no impide el acceso. Este registro no es necesario para comprar directamente en Amazon y no se presenta como consentimiento de marketing ni contrato de venta NerLev. Su necesidad, proporcionalidad y base propia aún deben validarse antes de activarlo. Al salir a Amazon también se aplica la información de privacidad de esa plataforma.',
      ],
      [
        'Novedades con consentimiento separado',
        'Solo usamos el email para novedades de libros, lanzamientos y emociones si marca la opción inicialmente desmarcada y confirma la inscripción por email. Guardamos elección, finalidad, idioma, fecha y versión y texto mostrados como prueba del consentimiento. Puede retirarlo mediante el enlace de baja sin afectar a la licitud del tratamiento anterior. La baja detiene futuras novedades, incluidas las tareas pendientes cubiertas; no borra pedidos ni impide mensajes necesarios para cumplirlos.',
      ],
      [
        'Sugerencias, contacto e información familiar',
        'Usamos mensajes de ayuda, sugerencias y colaboración y sus contactos para analizarlos y responder. Las consultas sobre una compra solicitada tienen base precontractual; la base y evaluación de interés legítimo de las demás solicitudes se documentarán antes de activar la recogida. El número de hijos y franjas de edad son opcionales para conocer intereses familiares; su base y necesidad también están en revisión. Los formularios se dirigen a adultos: no pedimos nombres de menores, fechas de nacimiento ni otros identificadores. No incluya salud, creencias religiosas personales u otros datos sensibles en texto libre.',
      ],
      [
        'Cuestionario y campañas anteriores',
        'El cuestionario y el envío del resultado tienen las elecciones e información de ese flujo. Participar no autoriza novedades de la tienda. Las respuestas y el resultado apoyan una sugerencia editorial, sin diagnóstico ni decisión con efectos jurídicos. Los pedidos anteriores con recogida pueden conservar datos necesarios para cumplirlos y atenderlos. No se asigna retroactivamente una nueva versión de consentimiento a registros históricos.',
      ],
      [
        'Servicios de la operación',
        'Usamos Supabase para la base de datos, Netlify para alojar y ejecutar la web, Resend para email y Stripe para pagos. Payload es el software del panel de gestión restringido de NerLev, ejecutado en la infraestructura de la operación. CTT recibe los datos necesarios para la distribución postal. Si contacta por email o WhatsApp, los mensajes pasan también por Google/Gmail o WhatsApp/Meta, según el canal elegido. Algunos servicios, como Stripe en ciertas actividades, tienen responsabilidades propias descritas en sus políticas. Los papeles contractuales, accesos, datos necesarios y acuerdos de tratamiento de cada cuenta aún deben validarse.',
      ],
      [
        'Cookies, carrito y acceso privado',
        'Las cookies necesarias guardan el país elegido hasta un año y el acceso privado a pedidos de la tienda hasta 180 días; los pedidos anteriores, hasta 90 días. El almacenamiento local del navegador guarda solo códigos de edición y cantidades del carrito, sin nombre, email ni dirección; puede quitarlos vaciando el carrito o borrando datos del sitio. Una cookie conserva la elección de medición hasta 180 días. Puede gestionar o borrar estos elementos en el navegador; se pueden cerrar accesos o reiniciar elecciones. El enlace privado de un pedido permite consultar datos personales: no lo comparta públicamente.',
      ],
      [
        'Medición opcional y seguridad',
        'Cuando está configurada, la medición usa PostHog solo tras su permiso, modificable en “Preferencias de cookies”. La configuración actual envía vistas de páginas públicas admitidas sin parámetros de la dirección, contenido de formularios, grabaciones de sesión ni captura automática de clics; excluye páginas privadas. Rechazar no impide leer ni comprar. Alojamiento y servicios pueden tratar metadatos técnicos, incluida la dirección IP, para operar y proteger el servicio.',
      ],
      [
        'Países y transferencias',
        'El vendedor está establecido en Brasil y los servicios indicados pueden implicar tratamiento fuera del Espacio Económico Europeo. No afirmamos que todos los datos permanezcan en la Unión Europea. Antes de activar los flujos deben confirmarse e informarse regiones, destinatarios y mecanismos aplicables a cada cuenta y subencargado, como una decisión de adecuación o garantías contractuales cuando procedan. La política pública de un proveedor no demuestra por sí sola que los acuerdos y la configuración de esta operación estén concluidos.',
      ],
      [
        'Conservación y supresión',
        'Los criterios propuestos son el tiempo necesario para pedido o contacto, garantías, prueba del consentimiento, seguridad y obligaciones legales que se determinen. Los plazos exactos por categoría aún requieren validación fiscal y operativa y se publicarán antes de activar los flujos correspondientes. Caducar una cookie, enlace o cotización no elimina registros de la base de datos. No se promete borrado automático: se analizan las solicitudes respetando obligaciones legales y defensa de derechos.',
      ],
      [
        'Sus derechos',
        'Cuando proceda puede solicitar acceso y copia, rectificación, supresión, limitación, portabilidad, oponerse al interés legítimo y retirar el consentimiento. Se respeta la oposición al marketing sin exigir motivo. Contacte por email con información suficiente para localizar el registro; solo se pide prueba adicional de identidad si es necesaria y proporcionada. La respuesta se debe normalmente en un mes; una prórroga legal y su motivo se comunican dentro del plazo inicial. Puede reclamar ante CNPD o la autoridad competente sin renunciar a otros recursos.',
      ],
    ],
  },
  fr: {
    termsLead:
      'Proposition de conditions de la boutique postale NerLev, préparée le 15 décembre 2026.',
    privacyLead:
      'Proposition d’information sur la confidentialité, préparée le 15 décembre 2026. Elle décrit les traitements prévus et les vérifications encore nécessaires.',
    legalPending:
      'Texte en cours de révision, sans approbation finale. Les paiements restent indisponibles : le régime fiscal, la facturation et les éléments juridiques et de confidentialité signalés doivent être finalisés. Préparer ce texte n’active ni paiements ni inscriptions marketing.',
    terms: [
      [
        'Vendeur, livre et édition',
        'NerLev est une marque éditoriale de Baxhen, identifiée ci-dessus. Le lancement est Quand j’ai peur — Une histoire de Davi (B01) ; l’édition physique portugaise a un prix annoncé de 10 € par exemplaire. Vérifiez langue physique, quantité et coordonnées de livraison dans le récapitulatif : changer la langue du site ne change pas l’édition du livre. L’achat doit être effectué par un adulte.',
      ],
      [
        'Prix et confirmation de commande',
        'Avant paiement, le panier indique le sous-total des livres, chaque envoi, les frais et le total en euros. Un devis expiré ou modifié doit être revu. Le traitement fiscal et le document applicable sont encore en validation ; nous ne présentons pas le reçu Stripe comme une facture. Les paiements ne seront pas ouverts avec ce point non résolu. La disponibilité est celle confirmée par le serveur pour la commande ; ajouter au panier ne réserve pas de stock.',
      ],
      [
        'Paiement et état de la commande',
        'Stripe traite le paiement sur sa page. Les formulaires NerLev ne collectent pas les numéros de carte. Revenir au site ne prouve pas le paiement : consultez l’état confirmé de la commande. S’il reste en attente, contactez-nous avant de réessayer. Référence et lien privé permettent de suivre la commande, mais l’email de confirmation et le reçu ne remplacent pas la documentation fiscale restant à définir.',
      ],
      [
        'Portugal et délai d’expédition',
        'Nous envoyons au Portugal continental, aux Açores et à Madère. Les livres en stock sont expédiés sous cinq jours ouvrés après confirmation du paiement. Cela ne signifie pas livraison dans ce délai : le transport postal a son propre délai, sans garantie d’arrivée pour une fête. Une précommande future indiquera sa prévision avant paiement. Sauf autre délai expressément convenu, la livraison doit intervenir sans retard injustifié et dans les 30 jours suivant le contrat. Contactez-nous en cas de retard afin d’appliquer les droits légaux de livraison et de résolution.',
      ],
      [
        'Frais, envois et transport',
        'Les frais du devis résultent du service postal, de l’emballage et de la composante de préparation. Une commande peut comporter plusieurs envois, présentés avant paiement. Dès que le sous-total global des livres atteint 40 €, tous les envois de cette commande sont gratuits. Les frais de livraison ne comptent pas dans ce seuil. Le suivi postal est proposé seulement si le service utilisé le prévoit. L’absence de suivi ne supprime pas vos droits ; le vendeur supporte le risque de perte ou de dommage jusqu’à réception par vous ou par la personne désignée, autre que le transporteur.',
      ],
      [
        'Rétractation sous 14 jours',
        'Pour l’achat à distance d’un livre physique ordinaire, vous pouvez vous rétracter sans motif dans les 14 jours calendaires suivant la réception. Si les biens d’une même commande sont livrés séparément, ce délai commence à la réception du dernier bien. Adressez une décision non équivoque à l’email d’assistance, avec commande et date ; aucune autorisation préalable n’est requise. Vous pouvez écrire « Je souhaite me rétracter de l’achat des livres suivants », avec livres, référence, dates de commande et réception, nom et adresse. Le formulaire complet ainsi que la nécessité et la forme d’une fonction de rétractation en ligne restent à valider avant l’ouverture des ventes.',
      ],
      [
        'Retour après rétractation',
        'Renvoyez les livres dans les 14 jours après notification de la rétractation. La proposition prévoit que le consommateur paie uniquement les frais directs de retour des livres sans défaut, annoncés avant achat ; défauts et erreurs d’envoi suivent la règle distincte ci-dessous. L’adresse opérationnelle de retour au Portugal doit encore être validée et publiée avant ouverture ; elle ne doit pas être confondue avec le siège enregistré du vendeur. Vous pouvez examiner le livre comme en magasin ; un emballage scellé n’est pas exigé. Seule une dépréciation due à des manipulations dépassant celles nécessaires pour vérifier sa nature et ses caractéristiques peut vous incomber.',
      ],
      [
        'Remboursement après rétractation',
        'La rétractation de tout l’achat donne droit au remboursement du montant payé, y compris les frais de livraison standard réellement payés. Le supplément d’un mode plus cher que vous avez choisi ne doit pas nécessairement être remboursé. Le remboursement intervient sous 14 jours après notification, avec le même moyen de paiement, sauf accord exprès sans frais pour vous. Nous pouvons le différer jusqu’à réception des livres ou preuve d’envoi, selon le premier événement, sauf si nous proposons de les récupérer. L’assistance traite annulations et remboursements ; cette proposition ne promet pas leur exécution automatique sur le site.',
      ],
      [
        'Livre endommagé, incorrect ou non conforme',
        'En cas de livre erroné, endommagé ou défectueux, contactez-nous avec référence et description ; une photo peut aider sans exclure d’autres preuves. La garantie légale des biens meubles neufs couvre les défauts de conformité apparus dans les trois ans suivant la livraison ; ceux des deux premières années sont présumés exister à la livraison selon la loi. Vous pouvez demander les recours légaux de mise en conformité, réduction du prix ou résolution, selon leurs conditions. Un défaut apparu dans les 30 premiers jours permet de demander remplacement immédiat ou résolution. La correction d’un défaut ne doit imposer au consommateur aucun coût de transport, matériel ou travail.',
      ],
      [
        'Questions, annulations et réclamations',
        'Utilisez l’email ou WhatsApp d’assistance indiqué ci-dessus pour paiements, retards, annulations ou réclamations. Indiquez la référence sans envoyer de données de carte ni divulguer le lien privé. Ces contacts ne limitent ni le recours aux autorités compétentes ni les droits impératifs du consommateur. Les mécanismes de réclamation et de règlement extrajudiciaire applicables doivent encore être identifiés ; nous ne prétendons pas adhérer à un centre d’arbitrage sans confirmation.',
      ],
      [
        'Amazon, actualités et anciennes commandes',
        'Hors du Portugal, seuls des liens Amazon vérifiés pour le pays et l’édition sont proposés. Le formulaire demande nom et email avant l’accès, selon la proposition de confidentialité ; il ne s’agit pas d’une commande NerLev. Le vendeur identifié sur Amazon et les conditions de cette plateforme régissent cet achat. Les actualités sont facultatives, distinctes et exigent confirmation par email ; une suggestion ne réserve ni ne commande de livres. Les anciennes commandes avec retrait conservent les conditions présentées pour cette commande.',
      ],
    ],
    privacy: [
      [
        'Responsable et contact',
        'L’entité Baxhen identifiée ci-dessus est responsable des données collectées par NerLev aux fins décrites ici. Contactez baxhentech@gmail.com pour la confidentialité ou exercer vos droits. La nécessité d’un représentant dans l’Union européenne ou d’autres fonctions de protection des données reste à évaluer ; aucune nomination n’est présentée comme achevée.',
      ],
      [
        'Commande, paiement et livraison',
        'Nous traitons nom et email de l’adulte, adresse, téléphone facultatif, livres, quantités, montants, références et états de paiement et d’envoi pour préparer l’achat demandé, exécuter la commande et assister le client. La base prévue est le contrat ou les démarches précontractuelles demandées. Les données strictement nécessaires aux obligations fiscales seront traitées sur cette base légale après validation du régime. Stripe reçoit les informations de paiement sur sa page ; NerLev reçoit identifiants et états, non le numéro complet de carte.',
      ],
      [
        'Demande d’accès à Amazon',
        'Le parcours international enregistre nom, email, pays, langue, édition et date avant de fournir un lien vérifié. Nom et email sont obligatoires pour ce parcours ; refuser les actualités n’empêche pas l’accès. Cet enregistrement n’est pas nécessaire pour acheter directement sur Amazon et n’est présenté ni comme consentement marketing ni comme contrat de vente NerLev. Sa nécessité, sa proportionnalité et sa base propre doivent encore être validées avant activation. Les informations de confidentialité Amazon s’appliquent également lorsque vous quittez le site pour cette plateforme.',
      ],
      [
        'Actualités avec consentement distinct',
        'Nous utilisons votre email pour les livres, lancements et émotions uniquement si vous cochez l’option initialement décochée et confirmez par email. Nous conservons choix, finalité, langue, date, version et texte affichés comme preuve du consentement. Retirez-le par le lien de désinscription sans affecter la licéité du traitement antérieur. La désinscription arrête les futures actualités, y compris les tâches en attente concernées ; elle n’efface pas de commande et n’empêche pas les messages nécessaires à son exécution.',
      ],
      [
        'Suggestions, contact et informations familiales',
        'Nous utilisons messages d’aide, suggestions, partenariats et coordonnées pour les étudier et répondre. Les demandes liées à un achat sollicité ont une base précontractuelle ; la base et l’évaluation de l’intérêt légitime des autres demandes seront documentées avant activation de la collecte. Nombre d’enfants et tranches d’âge sont facultatifs pour comprendre les intérêts familiaux ; leur base et nécessité restent en révision. Les formulaires s’adressent aux adultes : ni noms d’enfants, ni dates de naissance, ni autres identifiants ne sont demandés. N’incluez pas de données de santé, convictions religieuses personnelles ou autres informations sensibles dans le texte libre.',
      ],
      [
        'Questionnaire et anciennes campagnes',
        'Le questionnaire et l’envoi du résultat ont les choix et informations propres à ce parcours. Participer n’autorise pas les actualités de la boutique. Réponses et résultat soutiennent une suggestion éditoriale, sans diagnostic ni décision ayant des effets juridiques. Les anciennes commandes avec retrait peuvent conserver les données nécessaires à leur exécution et assistance. Une nouvelle version de consentement n’est pas attribuée rétroactivement aux anciens enregistrements.',
      ],
      [
        'Services utilisés',
        'Nous utilisons Supabase pour la base de données, Netlify pour héberger et exécuter le site, Resend pour les emails et Stripe pour les paiements. Payload est le logiciel du panneau de gestion restreint NerLev, exécuté dans l’infrastructure de l’opération. CTT reçoit les données nécessaires à la distribution postale. Les messages par email ou WhatsApp passent aussi par Google/Gmail ou WhatsApp/Meta, selon le canal choisi. Certains services, comme Stripe pour certaines activités, ont leurs propres responsabilités décrites dans leurs politiques. Les rôles contractuels, accès, données nécessaires et accords de traitement de chaque compte doivent encore être validés.',
      ],
      [
        'Cookies, panier et accès privé',
        'Les cookies nécessaires conservent le pays choisi jusqu’à un an et l’accès privé aux commandes boutique jusqu’à 180 jours ; les anciennes commandes, jusqu’à 90 jours. Le stockage local du navigateur conserve seulement codes d’édition et quantités du panier, sans nom, email ou adresse ; retirez-les en vidant le panier ou les données du site. Un cookie conserve le choix de mesure jusqu’à 180 jours. Vous pouvez gérer ou supprimer ces éléments dans le navigateur, ce qui peut terminer les accès et réinitialiser les choix. Le lien privé d’une commande donne accès à des données personnelles : ne le partagez pas publiquement.',
      ],
      [
        'Mesure facultative et sécurité',
        'Lorsqu’elle est configurée, la mesure utilise PostHog uniquement après votre autorisation, modifiable dans « Préférences de cookies ». La configuration actuelle transmet les vues publiques autorisées sans paramètres d’adresse, contenu des formulaires, enregistrement de session ou capture automatique des clics ; les pages privées sont exclues. Refuser n’empêche ni lecture ni achat. Hébergement et services peuvent traiter des métadonnées techniques, dont l’adresse IP, pour fonctionner et protéger le service.',
      ],
      [
        'Pays de traitement et transferts',
        'Le vendeur est établi au Brésil et les services cités peuvent impliquer un traitement hors de l’Espace économique européen. Nous ne déclarons pas que toutes les données restent dans l’Union européenne. Avant activation des parcours, régions, destinataires et mécanismes applicables à chaque compte et sous-traitant doivent être confirmés et indiqués, par exemple décision d’adéquation ou garanties contractuelles lorsque nécessaires. La politique publique d’un prestataire ne prouve pas à elle seule que les accords et la configuration de cette opération sont achevés.',
      ],
      [
        'Conservation et effacement',
        'Les critères proposés sont la durée nécessaire à la commande ou au contact, aux garanties, à la preuve du consentement, à la sécurité et aux obligations légales identifiées. Les durées exactes par catégorie exigent encore validation fiscale et opérationnelle et seront publiées avant activation des parcours concernés. L’expiration d’un cookie, lien ou devis n’efface pas les enregistrements de la base. Aucun effacement automatique n’est promis : les demandes sont examinées en respectant obligations légales et défense des droits.',
      ],
      [
        'Vos droits',
        'Selon les conditions applicables, vous pouvez demander accès et copie, rectification, effacement, limitation, portabilité, vous opposer à l’intérêt légitime et retirer votre consentement. L’opposition au marketing est respectée sans motif requis. Contactez-nous par email avec les informations permettant de retrouver le dossier ; une preuve d’identité supplémentaire n’est demandée que si nécessaire et proportionnée. La réponse est normalement due sous un mois ; toute prolongation légale motivée est signalée dans le délai initial. Vous pouvez saisir la CNPD ou l’autorité compétente sans renoncer à d’autres recours.',
      ],
    ],
  },
}

const sources = {
  terms: [
    {
      label: 'Decreto-Lei 24/2014 — contratos à distância',
      href: 'https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2014-73222992',
    },
    {
      label: 'Decreto-Lei 84/2021 — conformidade dos bens',
      href: 'https://diariodarepublica.pt/dr/detalhe/decreto-lei/84-2021-172938301',
    },
  ],
  privacy: [
    {
      label: 'RGPD / GDPR — Regulamento (UE) 2016/679',
      href: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
    },
    { label: 'CNPD — direitos', href: 'https://www.cnpd.pt/cidadaos/direitos/' },
    { label: 'CNPD — reclamações', href: 'https://www.cnpd.pt/cidadaos/participacoes/' },
    { label: 'Stripe — Privacy Policy', href: 'https://stripe.com/privacy' },
    { label: 'Resend — Privacy Policy', href: 'https://resend.com/legal/privacy-policy' },
    { label: 'Supabase — Privacy Policy', href: 'https://supabase.com/privacy' },
    { label: 'Netlify — Privacy Statement', href: 'https://www.netlify.com/privacy/' },
    { label: 'PostHog — Privacy Policy', href: 'https://posthog.com/privacy' },
    {
      label: 'CTT — Política de Privacidade',
      href: 'https://www.ctt.pt/home/politica-privacidade/index',
    },
    { label: 'Google — Privacy Policy', href: 'https://policies.google.com/privacy' },
    {
      label: 'WhatsApp — Privacy Policy',
      href: 'https://www.whatsapp.com/legal/privacy-policy-eea',
    },
  ],
}

export function legalDraftReferences(locale: Locale, kind: 'terms' | 'privacy') {
  const heading = {
    pt: 'Fontes oficiais e informações dos serviços',
    en: 'Official sources and service information',
    es: 'Fuentes oficiales e información de los servicios',
    fr: 'Sources officielles et informations des services',
  }[locale]
  return { heading, links: sources[kind] }
}
