const campaignPattern = /^[a-z0-9-]{1,120}$/
const publicPath =
  /^\/(pt|en|es|fr)(?:\/(?:livros(?:\/[a-z0-9-]+(?:\/amostra)?)?|missao|parceiros|ajuda|termos|privacidade|descobrir|reservar|pre-venda|reserva\/confirmada|igrejas\/[a-z0-9-]+\/natal))?\/?$/

export function campaignFromLocation(
  pathname: string,
  queryCampaign: string | null,
): string | null {
  if (queryCampaign && campaignPattern.test(queryCampaign)) return queryCampaign
  const slug = pathname.match(/^\/(?:pt|en|es|fr)\/igrejas\/([a-z0-9-]{1,120})\/natal\/?$/)?.[1]
  return slug ?? null
}

/** Carry public church origin only; private, administrative and external URLs stay untouched. */
export function publicCampaignHref(href: string, campaign: string | null): string {
  if (
    !campaign ||
    !campaignPattern.test(campaign) ||
    !href.startsWith('/') ||
    href.startsWith('//')
  )
    return href
  const url = new URL(href, 'https://nerlev.invalid')
  if (
    url.origin !== 'https://nerlev.invalid' ||
    !publicPath.test(url.pathname) ||
    url.searchParams.has('campaign')
  )
    return href
  url.searchParams.set('campaign', campaign)
  return url.pathname + url.search + url.hash
}
