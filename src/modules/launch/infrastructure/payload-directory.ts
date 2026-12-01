import 'server-only'
import type { Payload } from 'payload'
import type { LaunchDirectory } from '@/modules/commerce/application/ports'
import { isCmsConfigured } from '../cms/configuration'
import {
  previewOffer,
  toPublicCampaign,
  toPublicPickupPoint,
  toSalesOffer,
} from '../cms/public-data'
import { confirmedPreviewCampaign, confirmedPreviewPoint } from '../cms/seed-data'

function reportReadFailure(area: string): void {
  console.error(`[nerlev-cms] ${area} unavailable`)
}

export async function getCmsPayload(): Promise<Payload | null> {
  if (!isCmsConfigured()) return null
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@/payload.config'),
  ])
  return getPayload({ config })
}

// Only this server projection can read the raw settings. User-scoped operations do not bypass ACL.
export async function getPublishedLaunchSettings(): Promise<unknown | null> {
  try {
    const payload = await getCmsPayload()
    if (!payload) return null
    const settings = await payload.findGlobal({
      slug: 'launch-settings',
      depth: 0,
      overrideAccess: true,
    })
    return settings.publicationStatus === 'published' ? settings : null
  } catch {
    reportReadFailure('Settings')
    return null
  }
}

export function createPayloadLaunchDirectory(): LaunchDirectory {
  return {
    async getOffer(id) {
      const offer = toSalesOffer(await getPublishedLaunchSettings())
      if (offer) return !id || offer.id === id ? offer : null
      return previewOffer(id)
    },
    async listActivePickupPoints() {
      try {
        const payload = await getCmsPayload()
        if (!payload) return []
        const points = []
        for (let page = 1; ; page++) {
          const result = await payload.find({
            collection: 'pickup-points',
            depth: 1,
            overrideAccess: false,
            page,
            limit: 100,
            sort: 'name',
            where: { and: [{ status: { equals: 'active' } }, { country: { equals: 'PT' } }] },
          })
          points.push(
            ...result.docs
              .map(toPublicPickupPoint)
              .filter((point): point is NonNullable<typeof point> => !!point),
          )
          if (!result.hasNextPage) break
        }
        return points
      } catch {
        reportReadFailure('Pickup directory')
        return []
      }
    },
    async getPickupPoint(key) {
      if (!isCmsConfigured())
        return key === confirmedPreviewPoint.key ? structuredClone(confirmedPreviewPoint) : null
      try {
        const payload = await getCmsPayload()
        if (!payload) return null
        const result = await payload.find({
          collection: 'pickup-points',
          depth: 1,
          overrideAccess: false,
          limit: 1,
          where: { externalKey: { equals: key } },
        })
        return result.docs.length ? toPublicPickupPoint(result.docs[0]) : null
      } catch {
        return null
      }
    },
    async getCampaign(slugOrKey) {
      if (!slugOrKey) return null
      if (!isCmsConfigured())
        return [confirmedPreviewCampaign.slug, confirmedPreviewCampaign.key].includes(slugOrKey)
          ? { ...confirmedPreviewCampaign }
          : null
      try {
        const payload = await getCmsPayload()
        if (!payload) return null
        const result = await payload.find({
          collection: 'campaigns',
          depth: 2,
          overrideAccess: false,
          limit: 1,
          where: { or: [{ slug: { equals: slugOrKey } }, { externalKey: { equals: slugOrKey } }] },
        })
        return result.docs.length ? toPublicCampaign(result.docs[0]) : null
      } catch {
        return null
      }
    },
  }
}
