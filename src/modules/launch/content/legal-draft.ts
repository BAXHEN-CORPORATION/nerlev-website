import type { Locale } from '@/lib/i18n/routing'
import { publicSite } from './site'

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
    termsLead:
      'Proposta revista de condições da loja postal NerLev, de 15 de dezembro de 2026, com as decisões de devolução e acesso internacional confirmadas.',
    privacyLead:
      'Proposta revista de privacidade, de 15 de dezembro de 2026. A compra, o questionário, os links internacionais e as escolhas facultativas de novidades têm finalidades distintas.',
    legalPending:
      'Texto em revisão final, sem versão legal aprovada. A cobrança continua indisponível enquanto não estiverem definidos o enquadramento fiscal e a faturação. As decisões sobre devolução em Portugal e links Amazon livres já foram confirmadas; esta página não ativa pagamentos nem inscrições de marketing.',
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
        'O pagamento é processado pelo Stripe na sua página de pagamento. Os formulários da NerLev não recolhem números de cartão. O regresso ao site, por si só, não prova pagamento: consulte o estado confirmado do pedido. Se ficar pendente, contacte o atendimento antes de tentar novamente. A referência e o link privado permitem acompanhar a encomenda. A confirmação deve incluir, em suporte duradouro, a informação contratada e o modelo de livre resolução. O email e o comprovativo Stripe não substituem o documento fiscal cujo enquadramento ainda está por concluir.',
      ],
      [
        'Portugal e prazo de expedição',
        'A entrega própria destina-se a Portugal continental, Açores e Madeira. Os livros em stock são expedidos em até cinco dias úteis após confirmação do pagamento. A entrega deve ocorrer sem demora injustificada e, salvo prazo diferente expressamente acordado antes da compra, até 30 dias corridos a contar do dia seguinte à celebração do contrato. Expedição não significa entrega em cinco dias: o transporte postal tem prazo próprio e não se garante chegada numa data festiva. Uma futura pré-venda terá previsão específica antes de pagar. Em caso de atraso, aplicam-se os direitos legais, incluindo fixar um prazo adicional razoável ou resolver o contrato nos casos previstos na lei.',
      ],
      [
        'Portes, remessas e transporte',
        'Os portes apresentados na cotação resultam do serviço postal, da embalagem e da componente de preparação. Uma encomenda pode ter remessas distintas; cada uma é apresentada antes do pagamento. Se o subtotal global dos livros atingir €40, todas as remessas dessa encomenda têm portes gratuitos. O valor dos portes não conta para atingir esse limite. O acompanhamento postal só é disponibilizado quando a modalidade usada o oferecer. A ausência de rastreio não retira os seus direitos; o risco de perda ou dano no transporte mantém-se com o vendedor até à receção por si ou por uma pessoa que indique, diferente do transportador.',
      ],
      [
        'Livre resolução em 14 dias',
        'Na compra à distância de um livro físico normal, pode desistir sem indicar motivo nos 14 dias seguidos a contar do dia seguinte à receção. Se os bens da mesma encomenda forem entregues separadamente, conta-se da receção do último bem. Comunique uma decisão inequívoca ao email de atendimento ou à morada do vendedor identificada acima; não precisa de autorização prévia. Pode preencher e enviar o modelo completo abaixo, mas não é obrigatório usá-lo. Basta enviar a comunicação antes de terminar o prazo. O modelo descarregável serve para comunicação por email ou papel; não é uma função automática de livre resolução online, cuja necessidade e forma continuam em validação.',
      ],
      [
        'Devolução após desistência',
        `Depois de comunicar a desistência, devolva os livros sem demora injustificada e no prazo de 14 dias. Nesta proposta operacional, o consumidor suporta o custo direto do retorno normal dos livros sem defeito, informado antes da compra; defeitos e erro de envio seguem a regra própria abaixo. Para a devolução física, envie os livros para NerLev / Baxhen, ${publicSite.returnsAddress}. Esta é a morada de retorno em Portugal; a sede brasileira identifica o vendedor para comunicações e não é o destino dos livros. A comunicação da desistência não depende de aprovação prévia. Pode examinar o livro como numa loja; não se exige embalagem inviolada. Só poderá responder por desvalorização causada por manuseamento além do necessário para verificar a natureza e as características do livro.`,
      ],
      [
        'Reembolso por livre resolução',
        'Ao resolver a totalidade da compra, tem direito ao reembolso do valor pago, incluindo os portes da entrega normal efetivamente pagos. Não há obrigação de reembolsar o suplemento de uma modalidade mais cara que tenha escolhido. O reembolso é efetuado sem demora injustificada e até 14 dias após a comunicação, pelo mesmo meio de pagamento, salvo acordo expresso sem custos para si. Podemos retê-lo até receber os livros ou prova do envio, consoante o que ocorrer primeiro, exceto se nos propusermos recolhê-los. O cancelamento e o reembolso são tratados pelo atendimento; a receção da comunicação não equivale a uma promessa de reembolso automático no site.',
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
        'Fora de Portugal, apresentamos links Amazon verificados para o país e a edição, com acesso livre: não precisa de dar nome, email, informação familiar ou consentimento de marketing para abrir o destino. A compra aí realizada segue o vendedor e as condições indicados na Amazon; não é uma encomenda na NerLev. A inscrição de novidades é facultativa, separada e depende de confirmação por email. Uma sugestão não reserva nem encomenda livros. Pedidos anteriores com levantamento mantêm as condições apresentadas nessa encomenda.',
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
        'Links Amazon sem cadastro',
        'Os links Amazon destinam-se a quem está fora de Portugal e só são mostrados para um destino e edição verificados. O acesso é livre e não exige nome, email ou informação familiar. A escolha de país e idioma serve para apresentar o destino adequado; não equivale a uma inscrição de novidades. Se escolher subscrever novidades, essa recolha ocorre no formulário facultativo e separado. Ao sair para a Amazon, aplicam-se também as informações de privacidade dessa plataforma.',
      ],
      [
        'Novidades com consentimento separado',
        'Só usamos o email para novidades sobre livros, lançamentos e emoções se escolher a opção própria, inicialmente desmarcada, e confirmar a inscrição pelo email recebido. Guardamos a escolha, a finalidade, o idioma, a data e a versão e texto apresentados para demonstrar o consentimento. Pode retirá-lo pelo link de cancelamento, sem afetar a licitude do tratamento anterior. O cancelamento interrompe os envios futuros de novidades, incluindo as tarefas pendentes abrangidas; não apaga uma encomenda nem impede mensagens necessárias ao seu cumprimento.',
      ],
      [
        'Sugestões, contacto e informação familiar',
        'Tratamos mensagens de ajuda, sugestões e parceria e os respetivos contactos para analisar e responder à solicitação. Diligências sobre uma compra pedida usam fundamento contratual ou pré-contratual; para as restantes respostas, esta proposta usa o interesse legítimo em dar seguimento ao contacto voluntário, limitado ao necessário e sujeito à ponderação dos seus direitos. Não usamos essas mensagens como autorização promocional. O número de filhos e as faixas etárias são informação facultativa para conhecer interesses editoriais das famílias; se a partilhar associada ao contacto do adulto, não é anónima. Não exigimos um perfil familiar para comprar, abrir links Amazon ou pedir novidades. A escolha de novidades não autoriza por si só outra utilização ou perfil promocional. Não pedimos nomes de crianças, datas de nascimento ou outros identificadores. Não inclua dados de saúde, religião pessoal ou outras informações sensíveis em texto livre.',
      ],
      [
        'Questionário e campanhas anteriores',
        'O questionário está disponível e, quando o inicia, cria uma sessão identificada por UUID, guardando idioma, respostas e resultado editorial. Se pedir o resultado por email, o endereço é associado à sessão para prestar esse envio solicitado; o UUID não torna anónimos os dados ligados ao email. A finalidade é responder ao pedido de orientação editorial, sem diagnóstico ou decisão com efeitos jurídicos. A escolha de novidades do questionário e a inscrição de novidades da loja são registos distintos: não transferimos automaticamente uma autorização de um fluxo para o outro. A participação não autoriza marketing. Os pedidos antigos com levantamento conservam as condições e os dados necessários ao cumprimento e apoio; não recebem retroativamente uma versão nova de consentimento.',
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
        'Quando configurada, a medição de navegação usa PostHog apenas após a sua autorização, alterável em “Preferências de cookies”. A configuração atual envia visualizações de páginas públicas admitidas, sem parâmetros do endereço, conteúdo de formulários, gravação de sessão ou captura automática de cliques; exclui páginas privadas. A recusa não impede ler ou comprar. Para operar e proteger o serviço, o alojamento e os serviços podem tratar metadados técnicos, incluindo endereço IP. A proposta usa interesse legítimo de segurança para limitar abuso e investigar incidentes, com dados e acessos proporcionais, sem transformar esses registos em perfis promocionais.',
      ],
      [
        'Países de tratamento e transferências',
        'A sede do vendedor é no Brasil e os serviços indicados podem envolver tratamento fora do Espaço Económico Europeu. A Decisão de Execução (UE) 2026/179, de 26 de janeiro de 2026, reconhece adequação do Brasil para as transferências abrangidas; não dispensa as restantes obrigações de proteção de dados nem cobre automaticamente todos os destinos ulteriores. Não declaramos que todos os dados ficam na União Europeia. Falta completar o inventário das regiões, destinatários e mecanismos aplicáveis às contas e subcontratantes efetivos. As informações públicas de um prestador não provam, por si só, a região ou os acordos desta conta.',
      ],
      [
        'Conservação e eliminação',
        'A proposta conserva dados de compra durante a entrega, assistência e exercício de garantias, separando depois os elementos ainda necessários a obrigação legal ou defesa de direitos. O prazo fiscal depende do enquadramento ainda por concluir. Contactos, sugestões e resultados pedidos são revistos quando a solicitação termina e não subsiste assunto pendente; os dados dispensáveis devem então ser eliminados ou anonimizados. Novidades são usadas até retirada do consentimento; prova e registo mínimo de supressão ficam separados do uso promocional pelo tempo necessário a respeitar a retirada e demonstrar os direitos. Registos de segurança são revistos no encerramento do incidente ou quando deixa de existir a finalidade que os justifica. A revisão e os pedidos de eliminação são tratados manualmente; não prometemos um cronograma de apagamento automático. Expirar um cookie, link ou cotação não elimina os registos da base.',
      ],
      [
        'Os seus direitos',
        'Nos termos aplicáveis, pode pedir acesso e cópia, retificação, apagamento, limitação, portabilidade, opor-se a tratamentos baseados em interesse legítimo e retirar consentimento. A oposição ao marketing é respeitada sem necessidade de justificar. Contacte o email acima com informação suficiente para localizar o registo; só pediremos prova adicional de identidade quando necessária e proporcional. A resposta é devida, em regra, num mês; se houver prorrogação legal, comunicamos a razão dentro do prazo inicial. Pode apresentar reclamação à CNPD ou à autoridade de controlo competente, sem ter de renunciar a outros meios de recurso.',
      ],
    ],
  },
  en: {
    termsLead:
      'Revised proposed NerLev postal store terms, dated 15 December 2026, incorporating confirmed returns and international access decisions.',
    privacyLead:
      'Revised proposed privacy information, dated 15 December 2026. Purchases, the questionnaire, international links and optional news choices have separate purposes.',
    legalPending:
      'Text under final review, without an approved legal version. Payments remain unavailable until tax arrangements and invoicing are defined. Portugal returns and freely accessible Amazon links have been confirmed; this page does not activate payments or marketing subscriptions.',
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
        'Stripe processes payment on its payment page. NerLev forms do not collect card numbers. Returning to the site does not itself prove payment: check the confirmed order status. If it remains pending, contact support before trying again. The reference and private link let you follow the order. The order confirmation must include the agreed contractual information and withdrawal form on a durable medium. The email and Stripe receipt do not replace the fiscal document whose applicable arrangements are still unresolved.',
      ],
      [
        'Portugal and dispatch time',
        'Our own delivery is available to mainland Portugal, the Azores and Madeira. In-stock books are dispatched within five business days after payment confirmation. Delivery must take place without undue delay and, unless a different period is expressly agreed before purchase, within 30 calendar days starting the day after the contract is concluded. Dispatch does not mean delivery within five days: postal transit has a separate time, and arrival for a festive date is not guaranteed. A future pre-order will show its own estimate before payment. Statutory delay rights apply, including setting a reasonable additional period or ending the contract in the cases provided by law.',
      ],
      [
        'Delivery charges, shipments and transport',
        'Quoted delivery charges reflect the postal service, packaging and preparation component. An order may have separate shipments, each shown before payment. When the whole order’s book subtotal reaches €40, all its shipments have free delivery. Delivery charges do not count towards that threshold. Postal tracking is available only if the service used provides it. Lack of tracking does not remove your rights; the seller bears the risk of loss or damage in transit until you, or a person you designate other than the carrier, receive the goods.',
      ],
      [
        'Withdrawal within 14 days',
        'For a distance purchase of an ordinary physical book, you may withdraw without giving a reason within 14 calendar days starting the day after receipt. If goods in the same order arrive separately, the period runs from receipt of the last good. Send an unambiguous decision to the support email or the seller address shown above; prior approval is not needed. You may complete and send the full model form below, but using it is optional. Sending your notice before the deadline is sufficient. The downloadable model is for email or paper communication; it is not an automatic online withdrawal function, whose necessity and implementation remain under review.',
      ],
      [
        'Returning books after withdrawal',
        `Return the books without undue delay and within 14 days after notifying withdrawal. Under this proposed operating policy, the consumer pays the direct cost of an ordinary return of books without a defect, disclosed before purchase; defects and dispatch errors follow the separate rule below. For physical returns, send the books to NerLev / Baxhen, ${publicSite.returnsAddress}. This is the returns address in Portugal; the Brazilian registered office identifies the seller for communications and is not the destination for books. Notice of withdrawal does not require prior approval. You may examine a book as in a shop; sealed packaging is not required. You may be responsible only for diminished value caused by handling beyond what is needed to establish the book’s nature and characteristics.`,
      ],
      [
        'Withdrawal refunds',
        'Withdrawing from the whole purchase entitles you to a refund of the amount paid, including standard outbound delivery charges actually paid. Any supplement for a more expensive delivery method you selected need not be refunded. Refunds are made without undue delay and within 14 days of notification through the same payment method, unless expressly agreed otherwise without cost to you. We may withhold the refund until receiving the books or proof of dispatch, whichever comes first, unless we offer to collect them. Support handles cancellation and refunds; acknowledging your notice does not promise automatic reimbursement on the website.',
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
        'Outside Portugal, verified Amazon links for the country and edition are freely accessible: no name, email, family information or marketing consent is needed to open the destination. The purchase there follows the seller and terms identified on Amazon; it is not a NerLev order. News subscriptions are optional, separate and require email confirmation. A suggestion does not reserve or order books. Earlier collection orders retain the terms presented for that order.',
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
        'Amazon links without registration',
        'Amazon links are intended for visitors outside Portugal and appear only for a verified destination and edition. Access is free and does not require a name, email or family information. Country and language choices select the appropriate destination; they do not subscribe you to news. If you choose news, data collection takes place in its separate optional form. Amazon’s own privacy information also applies when you leave for its platform.',
      ],
      [
        'News with separate consent',
        'We use your email for news about books, releases and emotions only if you choose the initially unchecked option and confirm using the email received. We record your choice, purpose, language, date and the displayed version and text as evidence of consent. Withdraw through the unsubscribe link without affecting the lawfulness of earlier processing. Cancellation stops future news, including the pending tasks it covers; it does not erase an order or stop messages needed to fulfil it.',
      ],
      [
        'Suggestions, contact and family information',
        'We process help, suggestion and partnership messages and their contact details to consider and answer the request. Steps relating to a requested purchase use a contractual or pre-contractual basis; for other replies, this proposal uses the legitimate interest in responding to a voluntary contact, limited to what is needed and subject to balancing your rights. Those messages do not authorise promotions. The number of children and age bands are optional information for understanding families’ editorial interests; if linked to the adult’s contact, they are not anonymous. A family profile is not required to buy, open Amazon links or request news. News consent does not itself authorise another use or promotional profile. We do not request children’s names, dates of birth or other identifiers. Do not include health, personal religious beliefs or other sensitive information in free text.',
      ],
      [
        'Questionnaire and earlier campaigns',
        'The questionnaire is available and creates a UUID-identified session when you start it, storing language, answers and an editorial result. If you request the result by email, that address is linked to the session to provide the requested delivery; a UUID does not anonymise data linked to an email. Its purpose is to answer the request for editorial guidance, without diagnosis or decisions with legal effects. Questionnaire news choices and store news subscriptions are separate records: permission is not automatically transferred between flows. Participation does not authorise marketing. Earlier collection orders keep their terms and data needed for fulfilment and support; they are not retroactively assigned a new consent version.',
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
        'When configured, browsing measurement uses PostHog only after permission, which you can change in “Cookie preferences”. The current configuration sends permitted public page views without address query parameters, form contents, session recordings or automatic click capture; private pages are excluded. Declining does not stop reading or buying. Hosting and service providers may process technical metadata, including IP addresses, to operate and protect the service. This proposal uses legitimate security interests to limit abuse and investigate incidents, with proportionate data and access, without turning those records into promotional profiles.',
      ],
      [
        'Processing countries and transfers',
        'The seller’s registered office is in Brazil and the listed services may involve processing outside the European Economic Area. Implementing Decision (EU) 2026/179 of 26 January 2026 recognises Brazil’s adequacy for covered transfers; it does not remove other data protection duties or automatically cover every onward destination. We do not claim that all data stay in the European Union. The inventory of regions, recipients and mechanisms applying to the actual accounts and subprocessors still needs to be completed. A provider’s public information does not itself prove this account’s region or agreements.',
      ],
      [
        'Retention and erasure',
        'The proposal retains purchase data during delivery, support and the exercise of guarantee rights, then separates elements still needed for a legal duty or defence of rights. Fiscal retention depends on the arrangements still to be resolved. Contacts, suggestions and requested results are reviewed when the request ends and no matter remains pending; unnecessary data should then be erased or anonymised. News is used until consent is withdrawn; evidence and a minimal suppression record are separated from promotional use for the time needed to honour withdrawal and demonstrate rights. Security records are reviewed when an incident closes or its justifying purpose ends. Reviews and erasure requests are handled manually; we do not promise an automatic deletion schedule. Expiry of a cookie, link or quote does not delete database records.',
      ],
      [
        'Your rights',
        'Where applicable, you may request access and a copy, correction, erasure, restriction and portability, object to legitimate-interest processing and withdraw consent. Marketing objections are respected without a reason being needed. Email us with enough information to locate the record; additional identity evidence is requested only when necessary and proportionate. A response is normally due within one month; any lawful extension and its reason will be notified within the initial period. You may complain to CNPD or the competent supervisory authority without giving up other remedies.',
      ],
    ],
  },
  es: {
    termsLead:
      'Propuesta revisada de condiciones de la tienda postal NerLev, de 15 de diciembre de 2026, con decisiones confirmadas de devolución y acceso internacional.',
    privacyLead:
      'Propuesta revisada de privacidad, de 15 de diciembre de 2026. Compra, cuestionario, enlaces internacionales y elecciones opcionales de novedades tienen finalidades distintas.',
    legalPending:
      'Texto en revisión final, sin versión legal aprobada. Los pagos siguen desactivados hasta definir el encuadre fiscal y la facturación. Las devoluciones en Portugal y los enlaces Amazon de acceso libre ya están confirmados; esta página no activa pagos ni suscripciones de marketing.',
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
        'Stripe procesa el pago en su página. Los formularios NerLev no recogen números de tarjeta. Volver a la web no demuestra por sí solo el pago: consulte el estado confirmado del pedido. Si sigue pendiente, contacte antes de intentarlo otra vez. La referencia y el enlace privado permiten consultar el pedido. La confirmación debe incluir la información contractual acordada y el formulario de desistimiento en un soporte duradero. El email y el recibo de Stripe no sustituyen el documento fiscal cuyo encuadre sigue pendiente.',
      ],
      [
        'Portugal y plazo de expedición',
        'El envío propio se destina a Portugal continental, Azores y Madeira. Los libros en stock se expiden en un máximo de cinco días hábiles tras confirmar el pago. La entrega debe realizarse sin demora injustificada y, salvo otro plazo acordado expresamente antes de comprar, en un máximo de 30 días naturales desde el día siguiente a la celebración del contrato. Expedir no significa entregar en cinco días: el transporte postal tiene un plazo propio y no se garantiza la llegada para una festividad. Una futura preventa mostrará su previsión antes del pago. Se aplican los derechos legales por retraso, incluida la fijación de un plazo adicional razonable o la resolución en los casos previstos por la ley.',
      ],
      [
        'Portes, remesas y transporte',
        'Los portes cotizados resultan del servicio postal, embalaje y componente de preparación. El pedido puede dividirse en remesas, mostradas antes de pagar. Si el subtotal global de libros alcanza 40 €, todas las remesas de ese pedido tienen portes gratuitos. Los portes no cuentan para alcanzar ese límite. Solo se ofrece seguimiento cuando lo incluye la modalidad utilizada. La falta de seguimiento no elimina derechos; el vendedor asume el riesgo de pérdida o daño hasta que usted, o una persona designada distinta del transportista, reciba los bienes.',
      ],
      [
        'Desistimiento en 14 días',
        'En una compra a distancia de un libro físico normal puede desistir sin justificarlo en los 14 días naturales desde el día siguiente a la recepción. Si los bienes del mismo pedido llegan por separado, se cuenta desde la recepción del último. Comunique una decisión inequívoca al email de atención o a la dirección del vendedor indicada arriba; no necesita autorización previa. Puede completar y enviar el modelo íntegro que aparece abajo, pero no es obligatorio usarlo. Basta enviar la comunicación antes de que venza el plazo. El modelo descargable sirve para comunicar por email o papel; no es una función automática online de desistimiento, cuya necesidad y forma siguen en validación.',
      ],
      [
        'Devolución tras desistir',
        `Devuelva los libros sin demora injustificada y en los 14 días siguientes a comunicar el desistimiento. Esta propuesta operativa prevé que el consumidor pague el coste directo de la devolución normal de libros sin defecto, informado antes de comprar; los defectos y errores de envío siguen la regla propia de abajo. Para la devolución física, envíe los libros a NerLev / Baxhen, ${publicSite.returnsAddress}. Es la dirección de devolución en Portugal; la sede brasileña identifica al vendedor para comunicaciones y no es el destino de los libros. Comunicar el desistimiento no necesita aprobación previa. Puede examinar el libro como en una tienda; no se exige embalaje precintado. Solo podrá responder de una pérdida de valor por una manipulación mayor de la necesaria para comprobar su naturaleza y características.`,
      ],
      [
        'Reembolso por desistimiento',
        'Al desistir de toda la compra tiene derecho al reembolso de lo pagado, incluidos los portes de entrega normal efectivamente abonados. No es obligatorio devolver el suplemento de una modalidad más cara que haya elegido. Se reembolsa sin demora injustificada y en un máximo de 14 días desde la comunicación, por el mismo medio de pago, salvo acuerdo expreso sin coste para usted. Podemos retener el reembolso hasta recibir los libros o la prueba de envío, lo que ocurra primero, salvo que ofrezcamos recogerlos. Atención al cliente gestiona cancelaciones y reembolsos; acusar recibo de la comunicación no promete un reembolso automático en la web.',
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
        'Fuera de Portugal mostramos enlaces Amazon verificados para país y edición con acceso libre: no necesita nombre, email, información familiar ni consentimiento de marketing para abrir el destino. La compra allí sigue al vendedor y las condiciones indicados en Amazon; no es un pedido NerLev. La suscripción de novedades es opcional, separada y requiere confirmar el email. Una sugerencia no reserva ni compra libros. Los pedidos anteriores con recogida conservan las condiciones presentadas para ese pedido.',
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
        'Enlaces Amazon sin registro',
        'Los enlaces Amazon se destinan a visitantes fuera de Portugal y solo aparecen para un destino y edición verificados. El acceso es libre y no requiere nombre, email ni información familiar. Elegir país e idioma sirve para presentar el destino adecuado; no equivale a suscribirse a novedades. Si elige novedades, la recogida se realiza en su formulario opcional y separado. Al salir a Amazon también se aplica la información de privacidad de esa plataforma.',
      ],
      [
        'Novedades con consentimiento separado',
        'Solo usamos el email para novedades de libros, lanzamientos y emociones si marca la opción inicialmente desmarcada y confirma la inscripción por email. Guardamos elección, finalidad, idioma, fecha y versión y texto mostrados como prueba del consentimiento. Puede retirarlo mediante el enlace de baja sin afectar a la licitud del tratamiento anterior. La baja detiene futuras novedades, incluidas las tareas pendientes cubiertas; no borra pedidos ni impide mensajes necesarios para cumplirlos.',
      ],
      [
        'Sugerencias, contacto e información familiar',
        'Tratamos mensajes de ayuda, sugerencias y colaboración y sus contactos para analizar y responder a la solicitud. Las gestiones de una compra solicitada usan base contractual o precontractual; para las demás respuestas, esta propuesta usa el interés legítimo de atender un contacto voluntario, limitado a lo necesario y ponderando sus derechos. Esos mensajes no autorizan promociones. El número de hijos y las franjas de edad son información opcional para conocer intereses editoriales familiares; si se vinculan al contacto adulto, no son anónimos. No exigimos un perfil familiar para comprar, abrir enlaces Amazon o pedir novedades. El consentimiento de novedades no autoriza por sí solo otro uso o perfil promocional. No pedimos nombres de menores, fechas de nacimiento u otros identificadores. No incluya salud, religión personal u otros datos sensibles en texto libre.',
      ],
      [
        'Cuestionario y campañas anteriores',
        'El cuestionario está disponible y al iniciarlo crea una sesión identificada por UUID, guardando idioma, respuestas y resultado editorial. Si pide el resultado por email, la dirección se asocia a la sesión para prestar ese envío solicitado; un UUID no anonimiza los datos vinculados al email. Su finalidad es responder a la orientación editorial solicitada, sin diagnóstico ni decisión con efectos jurídicos. La elección de novedades del cuestionario y la suscripción de la tienda son registros distintos: no transferimos automáticamente permisos entre flujos. Participar no autoriza marketing. Los pedidos anteriores con recogida conservan condiciones y datos necesarios para cumplirlos y atenderlos; no reciben retroactivamente una nueva versión de consentimiento.',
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
        'Cuando está configurada, la medición usa PostHog solo tras su permiso, modificable en “Preferencias de cookies”. La configuración actual envía vistas de páginas públicas admitidas sin parámetros de la dirección, contenido de formularios, grabaciones de sesión ni captura automática de clics; excluye páginas privadas. Rechazar no impide leer ni comprar. Alojamiento y servicios pueden tratar metadatos técnicos, incluida la dirección IP, para operar y proteger el servicio. Esta propuesta usa el interés legítimo de seguridad para limitar abusos e investigar incidentes, con datos y accesos proporcionados, sin convertir esos registros en perfiles promocionales.',
      ],
      [
        'Países y transferencias',
        'La sede del vendedor está en Brasil y los servicios indicados pueden implicar tratamiento fuera del Espacio Económico Europeo. La Decisión de Ejecución (UE) 2026/179, de 26 de enero de 2026, reconoce la adecuación de Brasil para las transferencias cubiertas; no elimina otras obligaciones ni cubre automáticamente todos los destinos posteriores. No afirmamos que todos los datos permanezcan en la Unión Europea. Falta completar el inventario de regiones, destinatarios y mecanismos aplicables a las cuentas y subencargados efectivos. La información pública de un proveedor no prueba por sí sola la región o los acuerdos de esta cuenta.',
      ],
      [
        'Conservación y supresión',
        'La propuesta conserva datos de compra durante entrega, asistencia y ejercicio de garantías, separando después los elementos necesarios para deberes legales o defensa de derechos. El plazo fiscal depende del encuadre aún pendiente. Contactos, sugerencias y resultados solicitados se revisan cuando termina la solicitud y no queda ningún asunto pendiente; los datos innecesarios deben eliminarse o anonimizarse. Las novedades se usan hasta retirar el consentimiento; prueba y registro mínimo de supresión se separan del uso promocional durante el tiempo necesario para respetar la retirada y demostrar derechos. Los registros de seguridad se revisan al cerrar el incidente o terminar su finalidad. La revisión y las solicitudes de borrado se gestionan manualmente; no prometemos un calendario de eliminación automática. Caducar una cookie, enlace o cotización no borra los registros de la base.',
      ],
      [
        'Sus derechos',
        'Cuando proceda puede solicitar acceso y copia, rectificación, supresión, limitación, portabilidad, oponerse al interés legítimo y retirar el consentimiento. Se respeta la oposición al marketing sin exigir motivo. Contacte por email con información suficiente para localizar el registro; solo se pide prueba adicional de identidad si es necesaria y proporcionada. La respuesta se debe normalmente en un mes; una prórroga legal y su motivo se comunican dentro del plazo inicial. Puede reclamar ante CNPD o la autoridad competente sin renunciar a otros recursos.',
      ],
    ],
  },
  fr: {
    termsLead:
      'Proposition révisée des conditions de la boutique postale NerLev, du 15 décembre 2026, intégrant les décisions confirmées de retour et d’accès international.',
    privacyLead:
      'Proposition révisée de confidentialité, du 15 décembre 2026. Achat, questionnaire, liens internationaux et choix facultatifs d’actualités ont des finalités distinctes.',
    legalPending:
      'Texte en révision finale, sans version juridique approuvée. Les paiements restent indisponibles jusqu’à la définition du régime fiscal et de la facturation. Retours au Portugal et liens Amazon en accès libre sont confirmés ; cette page n’active ni paiements ni inscriptions marketing.',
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
        'Stripe traite le paiement sur sa page. Les formulaires NerLev ne collectent pas les numéros de carte. Revenir au site ne prouve pas le paiement : consultez l’état confirmé de la commande. S’il reste en attente, contactez-nous avant de réessayer. Référence et lien privé permettent de suivre la commande. La confirmation doit inclure sur support durable les informations contractuelles convenues et le modèle de rétractation. L’email et le reçu Stripe ne remplacent pas le document fiscal dont le régime reste à préciser.',
      ],
      [
        'Portugal et délai d’expédition',
        'Notre livraison propre concerne le Portugal continental, les Açores et Madère. Les livres en stock sont expédiés sous cinq jours ouvrés après confirmation du paiement. La livraison doit intervenir sans retard injustifié et, sauf autre délai expressément convenu avant l’achat, sous 30 jours calendaires à compter du lendemain de la conclusion du contrat. Expédier ne signifie pas livrer en cinq jours : le transport postal a son propre délai, sans garantie d’arrivée pour une fête. Une précommande future indiquera sa prévision avant paiement. Les droits légaux en cas de retard s’appliquent, dont la fixation d’un délai supplémentaire raisonnable ou la résolution dans les cas prévus par la loi.',
      ],
      [
        'Frais, envois et transport',
        'Les frais du devis résultent du service postal, de l’emballage et de la composante de préparation. Une commande peut comporter plusieurs envois, présentés avant paiement. Dès que le sous-total global des livres atteint 40 €, tous les envois de cette commande sont gratuits. Les frais de livraison ne comptent pas dans ce seuil. Le suivi postal est proposé seulement si le service utilisé le prévoit. L’absence de suivi ne supprime pas vos droits ; le vendeur supporte le risque de perte ou de dommage jusqu’à réception par vous ou par la personne désignée, autre que le transporteur.',
      ],
      [
        'Rétractation sous 14 jours',
        'Pour l’achat à distance d’un livre physique ordinaire, vous pouvez vous rétracter sans motif dans les 14 jours calendaires à compter du lendemain de la réception. Si les biens d’une même commande arrivent séparément, le délai court depuis la réception du dernier bien. Adressez une décision non équivoque à l’email d’assistance ou à l’adresse du vendeur indiquée ci-dessus ; aucune autorisation préalable n’est requise. Vous pouvez compléter et envoyer le modèle intégral ci-dessous, sans obligation de l’utiliser. Il suffit d’envoyer la communication avant l’expiration du délai. Le modèle téléchargeable sert à communiquer par email ou papier ; ce n’est pas une fonction automatique de rétractation en ligne, dont la nécessité et la forme restent en validation.',
      ],
      [
        'Retour après rétractation',
        `Renvoyez les livres sans retard injustifié et sous 14 jours après notification de la rétractation. Cette proposition opérationnelle prévoit que le consommateur paie les frais directs du retour normal de livres sans défaut, annoncés avant achat ; défauts et erreurs d’envoi suivent la règle distincte ci-dessous. Pour le retour physique, envoyez les livres à NerLev / Baxhen, ${publicSite.returnsAddress}. C’est l’adresse de retour au Portugal ; le siège brésilien identifie le vendeur pour les communications et n’est pas la destination des livres. Notifier la rétractation ne nécessite aucune approbation préalable. Vous pouvez examiner le livre comme en magasin ; un emballage scellé n’est pas exigé. Seule une dépréciation due à des manipulations dépassant celles nécessaires pour vérifier sa nature et ses caractéristiques peut vous incomber.`,
      ],
      [
        'Remboursement après rétractation',
        'La rétractation de tout l’achat donne droit au remboursement du montant payé, y compris les frais de livraison standard réellement payés. Le supplément d’un mode plus cher que vous avez choisi ne doit pas nécessairement être remboursé. Le remboursement intervient sans retard injustifié et sous 14 jours après notification, avec le même moyen de paiement, sauf accord exprès sans frais pour vous. Nous pouvons le différer jusqu’à réception des livres ou preuve d’envoi, selon le premier événement, sauf si nous proposons de les récupérer. L’assistance traite annulations et remboursements ; accuser réception de la communication ne promet pas un remboursement automatique sur le site.',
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
        'Hors du Portugal, les liens Amazon vérifiés pour le pays et l’édition sont en accès libre : aucun nom, email, renseignement familial ni consentement marketing n’est nécessaire pour ouvrir le lien. L’achat y suit le vendeur et les conditions indiqués sur Amazon ; ce n’est pas une commande NerLev. L’inscription aux actualités est facultative, séparée et exige confirmation par email. Une suggestion ne réserve ni ne commande de livres. Les anciennes commandes avec retrait gardent les conditions présentées pour cette commande.',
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
        'Liens Amazon sans inscription',
        'Les liens Amazon sont destinés aux visiteurs hors du Portugal et ne sont présentés que pour une destination et une édition vérifiées. L’accès est libre et ne demande ni nom, email ni renseignements familiaux. Le choix du pays et de la langue sert à sélectionner la bonne destination ; il ne vous inscrit pas aux actualités. Si vous choisissez les actualités, la collecte passe par leur formulaire facultatif et séparé. Les informations de confidentialité Amazon s’appliquent aussi lorsque vous quittez le site pour cette plateforme.',
      ],
      [
        'Actualités avec consentement distinct',
        'Nous utilisons votre email pour les livres, lancements et émotions uniquement si vous cochez l’option initialement décochée et confirmez par email. Nous conservons choix, finalité, langue, date, version et texte affichés comme preuve du consentement. Retirez-le par le lien de désinscription sans affecter la licéité du traitement antérieur. La désinscription arrête les futures actualités, y compris les tâches en attente concernées ; elle n’efface pas de commande et n’empêche pas les messages nécessaires à son exécution.',
      ],
      [
        'Suggestions, contact et informations familiales',
        'Nous traitons les messages d’aide, suggestions et partenariat et leurs coordonnées pour examiner et répondre à la demande. Les démarches liées à un achat demandé reposent sur le contrat ou les mesures précontractuelles ; pour les autres réponses, cette proposition utilise l’intérêt légitime de répondre à un contact volontaire, limité au nécessaire et sous réserve de la mise en balance de vos droits. Ces messages n’autorisent pas de promotions. Nombre d’enfants et tranches d’âge sont facultatifs pour comprendre les intérêts éditoriaux des familles ; liés au contact de l’adulte, ils ne sont pas anonymes. Aucun profil familial n’est exigé pour acheter, ouvrir les liens Amazon ou demander les actualités. Le consentement aux actualités n’autorise pas à lui seul un autre usage ou profil promotionnel. Nous ne demandons ni noms d’enfants ni dates de naissance ou autres identifiants. N’incluez pas de santé, religion personnelle ou autres données sensibles dans les champs libres.',
      ],
      [
        'Questionnaire et anciennes campagnes',
        'Le questionnaire est disponible et crée au démarrage une session identifiée par UUID, enregistrant langue, réponses et résultat éditorial. Si vous demandez le résultat par email, cette adresse est liée à la session pour assurer cet envoi demandé ; l’UUID n’anonymise pas les données liées à l’email. La finalité est de répondre à la demande d’orientation éditoriale, sans diagnostic ni décision ayant des effets juridiques. Le choix d’actualités du questionnaire et l’inscription de la boutique sont des enregistrements distincts : aucune autorisation n’est transférée automatiquement entre parcours. Participer n’autorise pas le marketing. Les anciennes commandes avec retrait gardent leurs conditions et les données nécessaires à leur exécution et assistance ; aucune nouvelle version de consentement ne leur est attribuée rétroactivement.',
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
        'Lorsqu’elle est configurée, la mesure utilise PostHog uniquement après votre autorisation, modifiable dans « Préférences de cookies ». La configuration actuelle transmet les vues publiques autorisées sans paramètres d’adresse, contenu des formulaires, enregistrement de session ou capture automatique des clics ; les pages privées sont exclues. Refuser n’empêche ni lecture ni achat. Hébergement et services peuvent traiter des métadonnées techniques, dont l’adresse IP, pour fonctionner et protéger le service. Cette proposition utilise l’intérêt légitime de sécurité pour limiter les abus et examiner les incidents, avec des données et accès proportionnés, sans transformer ces enregistrements en profils promotionnels.',
      ],
      [
        'Pays de traitement et transferts',
        'Le siège du vendeur se situe au Brésil et les services indiqués peuvent traiter hors de l’Espace économique européen. La décision d’exécution (UE) 2026/179 du 26 janvier 2026 reconnaît l’adéquation du Brésil pour les transferts couverts ; elle ne supprime pas les autres obligations ni ne couvre automatiquement toutes les destinations ultérieures. Nous n’affirmons pas que toutes les données restent dans l’Union européenne. L’inventaire des régions, destinataires et mécanismes applicables aux comptes et sous-traitants réels doit encore être complété. Les informations publiques d’un prestataire ne prouvent pas à elles seules la région ou les accords de ce compte.',
      ],
      [
        'Conservation et effacement',
        'La proposition conserve les données d’achat pendant livraison, assistance et exercice des garanties, puis sépare les éléments encore nécessaires à une obligation légale ou à la défense de droits. La durée fiscale dépend du régime encore à préciser. Contacts, suggestions et résultats demandés sont réexaminés à la fin de la demande sans affaire en attente ; les données inutiles doivent alors être effacées ou anonymisées. Les actualités sont utilisées jusqu’au retrait du consentement ; preuve et registre minimal d’opposition sont séparés de l’usage promotionnel pour la durée nécessaire au respect du retrait et à la preuve des droits. Les journaux de sécurité sont réexaminés à la clôture de l’incident ou à la fin de leur finalité. Révisions et demandes d’effacement sont traitées manuellement ; aucun calendrier d’effacement automatique n’est promis. L’expiration d’un cookie, lien ou devis n’efface pas les données de la base.',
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
