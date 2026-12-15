import { notFound } from 'next/navigation'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { publicMetadata } from '@/modules/launch/ui/page-context'
import { StoreBuyPage } from '@/modules/store/ui'
import { storePageContext, type StorePageProps } from '@/modules/store/page-context'

type Props = StorePageProps & { params: Promise<{ locale: string; sku: string }> }
export async function generateMetadata(props: Props) {
  const { locale, data } = await storePageContext(props)
  const { sku } = await props.params
  const product = data.products.find((p) => p.sku === sku)
  return product
    ? publicMetadata(locale, `/comprar/${encodeURIComponent(sku)}`, product.title, product.subtitle)
    : {}
}
export default async function Buy(props: Props) {
  const { locale, data } = await storePageContext(props)
  const { sku } = await props.params
  const product = data.products.find((p) => p.sku === sku)
  if (!product) notFound()
  return (
    <SiteFrame locale={locale} country={data.country}>
      <StoreBuyPage data={data} product={product} />
    </SiteFrame>
  )
}
