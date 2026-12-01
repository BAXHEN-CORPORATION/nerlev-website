import type { Locale } from '@/lib/i18n/routing'
import { launchCopy } from '../content/copy'
import { publicSite } from '../content/site'
import { ContactLinks } from './ContactLinks'

const texts = {
  pt: [
    [
      'Interesse gratuito e novidades',
      'Usamos o email e os dados que indicar para registar o interesse, responder ao pedido e enviar a confirmação. Em Portugal, a quantidade e a preferência de igreja ajudam a organizar a campanha.',
    ],
    [
      'Compra e levantamento',
      'Usamos nome do adulto, email, livro, quantidade e ponto escolhido para tratar a encomenda e o levantamento. O Stripe processa o pagamento; a NerLev não recolhe números de cartão. O responsável do ponto recebe apenas os dados necessários à entrega.',
    ],
    [
      'Campanhas e contactos',
      'A ligação de uma campanha identifica a divulgação, sem dados do comprador. Pedidos de ajuda e parceria usam os contactos e a mensagem indicados para tratar a solicitação.',
    ],
    [
      'Marketing e questionário',
      'Receber novidades é opcional e separado do pedido. O questionário e suas perguntas abertas mantêm consentimentos próprios. Não inclua dados que identifiquem crianças nas respostas ou mensagens.',
    ],
    [
      'Cookies e medição',
      'Cookies necessários permitem guardar escolhas e acessos. Medição opcional depende da sua escolha. Páginas privadas e dados de acesso ao pedido ficam fora da medição de navegação.',
    ],
    [
      'Pedidos sobre os seus dados',
      'Para esclarecer o tratamento dos dados ou pedir uma alteração, contacte o atendimento. Indique apenas os dados necessários para localizar a sua solicitação.',
    ],
  ],
  en: [
    [
      'Free interest and news',
      'We use the email and details you provide to record interest, handle the request and send confirmation. In Portugal, quantity and preferred church help organise the campaign.',
    ],
    [
      'Purchases and collection',
      'We use the adult’s name, email, book, quantity and chosen point to handle the order and collection. Stripe processes payment; NerLev does not collect card numbers. Collection staff receive only information needed to hand over the order.',
    ],
    [
      'Campaigns and contact',
      'A campaign link identifies the promotion without buyer information. Help and partnership requests use the contact details and message supplied to handle the request.',
    ],
    [
      'Marketing and questionnaire',
      'News is optional and separate from the request. The questionnaire and open questions have their own consent choices. Do not include information identifying children in answers or messages.',
    ],
    [
      'Cookies and measurement',
      'Necessary cookies save choices and access. Optional measurement depends on your choice. Private pages and order-access information are excluded from browsing measurement.',
    ],
    [
      'Requests about your data',
      'Contact customer service to ask about data processing or request a change. Include only the information needed to locate your request.',
    ],
  ],
  es: [
    [
      'Interés gratuito y novedades',
      'Usamos el email y los datos indicados para registrar interés, tratar la solicitud y enviar la confirmación. En Portugal, cantidad e iglesia preferida ayudan a organizar la campaña.',
    ],
    [
      'Compra y recogida',
      'Usamos nombre del adulto, email, libro, cantidad y punto para tratar el pedido y la recogida. Stripe procesa el pago; NerLev no recoge números de tarjeta. El responsable recibe solo los datos necesarios para entregar.',
    ],
    [
      'Campañas y contacto',
      'El enlace identifica la campaña sin datos del comprador. Las solicitudes de ayuda y colaboración usan los contactos y el mensaje indicados para responder.',
    ],
    [
      'Marketing y cuestionario',
      'Las novedades son opcionales y separadas de la solicitud. El cuestionario y las preguntas abiertas tienen su propio consentimiento. No incluya datos que identifiquen a niños.',
    ],
    [
      'Cookies y medición',
      'Las cookies necesarias guardan elecciones y accesos. La medición opcional depende de su elección. Páginas privadas y datos de acceso quedan fuera de la medición de navegación.',
    ],
    [
      'Solicitudes sobre sus datos',
      'Contacte con atención al cliente para aclaraciones o cambios. Indique solo lo necesario para localizar la solicitud.',
    ],
  ],
  fr: [
    [
      'Intérêt gratuit et nouvelles',
      'Nous utilisons l’email et les informations fournis pour enregistrer l’intérêt, traiter la demande et envoyer la confirmation. Au Portugal, quantité et église préférée aident à organiser la campagne.',
    ],
    [
      'Achat et retrait',
      'Nous utilisons nom de l’adulte, email, livre, quantité et point choisi pour traiter la commande et le retrait. Stripe traite le paiement ; NerLev ne collecte pas les numéros de carte. Le responsable reçoit uniquement les données nécessaires à la remise.',
    ],
    [
      'Campagnes et contact',
      'Le lien identifie la campagne sans données de l’acheteur. Les demandes d’aide et de partenariat utilisent les contacts et le message fournis pour traiter la demande.',
    ],
    [
      'Marketing et questionnaire',
      'Les nouvelles sont facultatives et distinctes de la demande. Questionnaire et questions ouvertes ont leurs propres consentements. N’incluez pas de données identifiant des enfants.',
    ],
    [
      'Cookies et mesure',
      'Les cookies nécessaires enregistrent choix et accès. La mesure facultative dépend de votre choix. Pages privées et données d’accès sont exclues de la mesure de navigation.',
    ],
    [
      'Demandes sur vos données',
      'Contactez le service client pour des précisions ou une modification. Indiquez uniquement les informations nécessaires pour retrouver la demande.',
    ],
  ],
}
export function PrivacyPage({ locale }: { locale: Locale }) {
  const c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">NerLev</span>
          <h1 id="h1">{c.privacy}</h1>
          <section className="legal__sec">
            <h2>{c.seller}</h2>
            <p>
              {publicSite.legalName}, {publicSite.taxId}. {publicSite.address}.
            </p>
            <p>
              <ContactLinks />
            </p>
          </section>
          {texts[locale].map(([heading, body]) => (
            <section className="legal__sec" key={heading}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </section>
    </main>
  )
}
