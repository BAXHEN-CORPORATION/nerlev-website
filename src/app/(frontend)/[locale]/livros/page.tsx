import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { publicMetadata } from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
import { StorefrontCatalog } from '@/modules/store/ui'
import { storePageContext, type StorePageProps } from '@/modules/store/page-context'

export async function generateMetadata(props: StorePageProps) {
  const { locale } = await storePageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, '/livros', c.books, c.booksTitle)
}
export default async function Books(props: StorePageProps) {
  const { locale, data } = await storePageContext(props)
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StorefrontCatalog data={data} />
    </SiteFrame>
  )
}
