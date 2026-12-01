import 'server-only'
import { headers } from 'next/headers'
import type { StaffPrincipal } from '@/modules/commerce/domain/types'
import { assignedPointIds, cmsPrincipal } from '../cms/access'
import { asRecord } from '../cms/public-data'
import { getCmsPayload } from './payload-directory'

export async function resolveStaffPrincipal(): Promise<StaffPrincipal | null> {
  try {
    const payload = await getCmsPayload()
    if (!payload) return null
    const authenticated = await payload.auth({ headers: await headers() })
    const user = authenticated.user
    if (!user) return null
    // Re-read role and assignment on every operation so revocation takes effect immediately.
    const fresh = await payload.findByID({
      collection: 'users',
      id: user.id,
      depth: 0,
      overrideAccess: false,
      user,
    })
    const principal = cmsPrincipal(fresh)
    if (
      !principal ||
      principal.disabled ||
      !['admin', 'pickup_operator'].includes(String(principal.role))
    )
      return null
    const scopedUser = { ...fresh, collection: 'users' } as typeof user
    const ids = assignedPointIds(principal)
    if (principal.role === 'pickup_operator' && !ids.length) return null
    const pickupPointKeys: string[] = []
    for (let page = 1; ; page++) {
      const result = await payload.find({
        collection: 'pickup-points',
        depth: 0,
        overrideAccess: false,
        user: scopedUser,
        page,
        limit: 100,
        ...(principal.role === 'pickup_operator' ? { where: { id: { in: ids } } } : {}),
      })
      for (const doc of result.docs) {
        const key = asRecord(doc).externalKey
        if (typeof key === 'string' && key) pickupPointKeys.push(key)
      }
      if (!result.hasNextPage) break
    }
    return {
      userId: String(principal.id),
      role: principal.role as StaffPrincipal['role'],
      pickupPointKeys,
    }
  } catch {
    return null
  }
}
