'use client'

import { useSyncExternalStore } from 'react'
import {
  CONSENT_COOKIE,
  CONSENT_EVENT,
  readAnalyticsConsent,
  type AnalyticsConsent,
} from '../domain/consent'

function subscribe(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback)
  return () => window.removeEventListener(CONSENT_EVENT, callback)
}
function snapshot() {
  return readAnalyticsConsent(document.cookie)
}
function serverSnapshot(): AnalyticsConsent {
  return null
}

export function useAnalyticsConsent() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot)
}
export function setAnalyticsConsent(value: Exclude<AnalyticsConsent, null>) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${value}; Path=/; SameSite=Lax; Max-Age=15552000${secure}`
  window.dispatchEvent(new Event(CONSENT_EVENT))
}
