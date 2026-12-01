'use client'

import { Suspense, type ComponentPropsWithoutRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { campaignFromLocation, publicCampaignHref } from '../content/campaign-navigation'

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & { href: string }
export function useCurrentCampaign(): string | null {
  const pathname = usePathname(),
    query = useSearchParams()
  return campaignFromLocation(pathname, query.get('campaign'))
}
function CampaignAnchor({ href, ...props }: Props) {
  const campaign = useCurrentCampaign()
  return <a {...props} href={publicCampaignHref(href, campaign)} />
}
export function CampaignLink(props: Props) {
  return (
    <Suspense fallback={<a {...props} />}>
      <CampaignAnchor {...props} />
    </Suspense>
  )
}
