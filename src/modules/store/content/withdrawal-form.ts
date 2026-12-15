import type { StoreLocale } from '../domain/types'
import { publicSite } from '@/modules/launch/content/site'

const copy = {
  pt: {
    title: 'Modelo de formulário de livre resolução',
    recipient: 'Para',
    instruction:
      'Preencha e envie apenas se pretender exercer o direito de livre resolução. Pode também enviar outra declaração inequívoca. A assinatura só é necessária se enviar em papel.',
    declaration:
      'Pela presente comunico/comunicamos (*) que resolvo/resolvemos (*) o meu/nosso (*) contrato de compra e venda relativo aos seguintes livros:',
    fields: [
      'Livros e quantidades:',
      'Referência da encomenda:',
      'Solicitado em (*) / recebido em (*):',
      'Nome do(s) consumidor(es):',
      'Endereço do(s) consumidor(es):',
      'Assinatura do(s) consumidor(es) (apenas em papel):',
      'Data:',
    ],
    deletion: '(*) Riscar o que não interessa.',
    addressNote:
      'A sede acima identifica o vendedor para comunicar a resolução; não é o destino físico de retorno dos livros. Morada de devolução em Portugal:',
  },
  en: {
    title: 'Model withdrawal form',
    recipient: 'To',
    instruction:
      'Complete and return this form only if you wish to withdraw. You may instead send another unambiguous statement. A signature is needed only for a paper form.',
    declaration:
      'I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract of sale for the following books:',
    fields: [
      'Books and quantities:',
      'Order reference:',
      'Ordered on (*) / received on (*):',
      'Name of consumer(s):',
      'Address of consumer(s):',
      'Signature of consumer(s) (paper form only):',
      'Date:',
    ],
    deletion: '(*) Delete as appropriate.',
    addressNote:
      'The registered office above identifies the seller for notifying withdrawal; it is not the physical destination for returning books. Return address in Portugal:',
  },
  es: {
    title: 'Modelo de formulario de desistimiento',
    recipient: 'A la atención de',
    instruction:
      'Cumplimenta y envía este formulario solo si deseas desistir. También puedes enviar otra declaración inequívoca. La firma solo es necesaria en papel.',
    declaration:
      'Por la presente comunico/comunicamos (*) que desisto/desistimos (*) de mi/nuestro (*) contrato de venta de los siguientes libros:',
    fields: [
      'Libros y cantidades:',
      'Referencia del pedido:',
      'Pedido el (*) / recibido el (*):',
      'Nombre del consumidor o consumidores:',
      'Domicilio del consumidor o consumidores:',
      'Firma del consumidor o consumidores (solo en papel):',
      'Fecha:',
    ],
    deletion: '(*) Táchese lo que no proceda.',
    addressNote:
      'El domicilio social anterior identifica al vendedor para comunicar el desistimiento; no es el destino físico para devolver los libros. Dirección de devolución en Portugal:',
  },
  fr: {
    title: 'Modèle de formulaire de rétractation',
    recipient: 'À l’attention de',
    instruction:
      'Complétez et renvoyez ce formulaire uniquement si vous souhaitez vous rétracter. Vous pouvez aussi envoyer une autre déclaration dénuée d’ambiguïté. La signature est nécessaire uniquement sur papier.',
    declaration:
      'Je/Nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat de vente portant sur les livres suivants :',
    fields: [
      'Livres et quantités :',
      'Référence de commande :',
      'Commandé le (*) / reçu le (*) :',
      'Nom du ou des consommateurs :',
      'Adresse du ou des consommateurs :',
      'Signature du ou des consommateurs (uniquement sur papier) :',
      'Date :',
    ],
    deletion: '(*) Rayez la mention inutile.',
    addressNote:
      'Le siège social ci-dessus identifie le vendeur pour notifier la rétractation ; ce n’est pas la destination physique du retour des livres. Adresse de retour au Portugal :',
  },
} as const

/** Public communication form and return address expressly authorised by the owner. */
export function withdrawalForm(locale: StoreLocale): { title: string; text: string } {
  const c = copy[locale]
  return {
    title: c.title,
    text: [
      c.title,
      c.instruction,
      `${c.recipient}: ${publicSite.legalName} (${publicSite.company} / ${publicSite.name})`,
      publicSite.address,
      publicSite.email,
      publicSite.whatsapp,
      '',
      c.declaration,
      '',
      ...c.fields.flatMap((field) => [field, '']),
      c.deletion,
      '',
      c.addressNote,
      publicSite.returnsAddress,
    ].join('\n'),
  }
}
