'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import posthog from 'posthog-js'
import { publicEnv } from '@/shared/infrastructure/env/env.client'
import { isPrivateAnalyticsPath } from '../domain/consent'
import { sanitizePublicPageview } from '../domain/public-event'
import { useAnalyticsConsent } from './consent-store'

let initialized = false
function ensureInitialized() {
  if (initialized || !publicEnv.NEXT_PUBLIC_POSTHOG_KEY) return
  posthog.init(publicEnv.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: publicEnv.NEXT_PUBLIC_POSTHOG_HOST,
    capture_pageview: false,
    capture_pageleave: false,
    autocapture: false,
    disable_session_recording: true,
    advanced_disable_feature_flags: true,
    capture_exceptions: false,
    persistence: 'memory',
    save_referrer: false,
    save_campaign_params: false,
    person_profiles: 'never',
    before_send: sanitizePublicPageview,
  })
  initialized = true
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const consent = useAnalyticsConsent()
  useEffect(() => {
    if (consent !== 'accepted' || !pathname || isPrivateAnalyticsPath(pathname)) {
      if (initialized) posthog.opt_out_capturing()
      return
    }
    ensureInitialized()
    if (!initialized) return
    posthog.opt_in_capturing()
    // No query string, access token, order reference, form data or private route.
    posthog.capture('$pageview', { $current_url: `${window.location.origin}${pathname}` })
  }, [pathname, consent])
  return children
}
