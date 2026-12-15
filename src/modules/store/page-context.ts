import 'server-only'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { isValidLocale } from '@/lib/i18n/routing'
import { getStorefrontData } from './actions'

export type StorePageProps = {
  params: Promise<{ locale: string }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}
export async function storePageContext(props: StorePageProps) {
  const { locale } = await props.params
  if (!isValidLocale(locale)) notFound()
  setRequestLocale(locale)
  return { locale, data: await getStorefrontData(locale) }
}

export const storePrivateMetadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export const storePageTitles = {
  pt: {
    home: 'Quando tenho medo — Uma história de Davi',
    description:
      'Uma história ilustrada para ler em família e conversar sobre o medo. Compre a edição escolhida com entrega em Portugal ou consulte a Amazon para outros países.',
    cart: 'Carrinho e entrega',
    buy: 'Comprar o livro',
    news: 'Novidades da NerLev',
    suggestions: 'Sugestões de emoções e livros',
    order: 'Acompanhar pedido',
    management: 'Loja e expedição',
    recovery: 'Recuperar acesso ao pedido',
    unavailable: 'Esta operação ainda não está disponível.',
  },
  en: {
    home: 'When I’m Afraid — A Story of David',
    description:
      'An illustrated story to read together and talk about fear. Choose an edition for delivery in Portugal or find an Amazon option for other countries.',
    cart: 'Cart and delivery',
    buy: 'Buy the book',
    news: 'NerLev news',
    suggestions: 'Suggest emotions and books',
    order: 'Track your order',
    management: 'Store and dispatch',
    recovery: 'Recover order access',
    unavailable: 'This operation is not available yet.',
  },
  es: {
    home: 'Cuando tengo miedo — Una historia de David',
    description:
      'Una historia ilustrada para leer en familia y conversar sobre el miedo. Elige una edición con entrega en Portugal o consulta Amazon para otros países.',
    cart: 'Carrito y entrega',
    buy: 'Comprar el libro',
    news: 'Novedades de NerLev',
    suggestions: 'Sugerir emociones y libros',
    order: 'Seguir pedido',
    management: 'Tienda y envíos',
    recovery: 'Recuperar acceso al pedido',
    unavailable: 'Esta operación todavía no está disponible.',
  },
  fr: {
    home: 'Quand j’ai peur — Une histoire de David',
    description:
      'Une histoire illustrée à lire en famille pour parler de la peur. Choisissez une édition livrée au Portugal ou consultez Amazon pour les autres pays.',
    cart: 'Panier et livraison',
    buy: 'Acheter le livre',
    news: 'Actualités NerLev',
    suggestions: 'Suggérer des émotions et des livres',
    order: 'Suivre la commande',
    management: 'Boutique et expédition',
    recovery: 'Récupérer l’accès à une commande',
    unavailable: 'Cette opération n’est pas encore disponible.',
  },
}
