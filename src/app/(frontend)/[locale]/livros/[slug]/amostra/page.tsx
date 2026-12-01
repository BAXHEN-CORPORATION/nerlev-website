import { notFound } from 'next/navigation'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { SamplePage } from '@/modules/launch/ui/PublicPages'
import {
  launchPageContext,
  publicMetadata,
  type LaunchPageProps,
} from '@/modules/launch/ui/page-context'
import { launchCopy } from '@/modules/launch/content/copy'
import { publicSite } from '@/modules/launch/content/site'

type Props = LaunchPageProps & { params: Promise<{ locale: string; slug: string }> }
export async function generateMetadata(props: Props) {
  const { locale } = await launchPageContext(props)
  const c = launchCopy(locale)
  return publicMetadata(locale, `/livros/${publicSite.bookSlug}/amostra`, c.sample, c.sampleLead)
}
export default async function BookSample(props: Props) {
  const { locale, context } = await launchPageContext(props)
  const { slug } = await props.params
  if (slug !== publicSite.bookSlug) notFound()
  return (
    <SiteFrame locale={locale} country={context.country}>
      <SamplePage context={context} />
    </SiteFrame>
  )
}
