import { listBooks } from '@/modules/catalog/application'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { CollectionPage } from '@/modules/launch/ui/PublicPages'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'

export async function generateMetadata(props: LaunchPageProps) {
  const { locale } = await launchPageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, '/livros', c.books, c.booksTitle)
}
export default async function Books(props: LaunchPageProps) {
  const { locale, context } = await launchPageContext(props)
  return (
    <SiteFrame locale={locale} country={context.country}>
      <CollectionPage context={context} books={listBooks()} />
    </SiteFrame>
  )
}
