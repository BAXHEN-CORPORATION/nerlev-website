import type { CaptureResult } from 'posthog-js'
import { isPrivateAnalyticsPath } from './consent'

const publicPath =
  /^\/(pt|en|es|fr)(?:\/(?:livros(?:\/[a-z0-9-]+(?:\/amostra)?)?|missao|parceiros|ajuda|termos|privacidade|descobrir|igrejas\/[a-z0-9-]+\/natal))?\/?$/

/** Reject unknown events and rebuild the payload; SDK-enriched referrers/person properties never leave. */
export function sanitizePublicPageview(event: CaptureResult | null): CaptureResult | null {
  if (!event || event.event !== '$pageview') return null
  const raw = event.properties.$current_url
  if (typeof raw !== 'string') return null
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    isPrivateAnalyticsPath(url.pathname) ||
    !publicPath.test(url.pathname)
  )
    return null
  const distinct = event.properties.distinct_id
  if (typeof distinct !== 'string' || !/^[a-f0-9-]{32,40}$/i.test(distinct)) return null
  return {
    uuid: event.uuid,
    event: '$pageview',
    timestamp: event.timestamp,
    properties: {
      token: event.properties.token,
      distinct_id: distinct,
      $current_url: `${url.origin}${url.pathname}`,
      $process_person_profile: false,
      $geoip_disable: true,
    },
  }
}
