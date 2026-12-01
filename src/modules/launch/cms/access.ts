import type { Access, FieldAccess, Where } from 'payload'

export type CmsPrincipal = {
  id: string | number
  role?: 'admin' | 'pickup_operator'
  disabled?: boolean
  assignedPickupPoints?: unknown[] | null
}

export function cmsPrincipal(value: unknown): CmsPrincipal | null {
  if (!value || typeof value !== 'object' || !('id' in value)) return null
  return value as CmsPrincipal
}

export function isAdminUser(value: unknown): boolean {
  const user = cmsPrincipal(value)
  return !!user && user.role === 'admin' && user.disabled !== true
}

export function relationshipId(value: unknown): string | null {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object' && 'id' in value) return relationshipId(value.id)
  return null
}

export function assignedPointIds(value: unknown): string[] {
  const user = cmsPrincipal(value)
  if (!user || user.disabled || user.role !== 'pickup_operator') return []
  return (user.assignedPickupPoints || []).map(relationshipId).filter((id): id is string => !!id)
}

export const adminOnly: Access = ({ req }) => isAdminUser(req.user)
export const adminField: FieldAccess = ({ req }) => isAdminUser(req.user)
export const noAccess: Access = () => false
export const ownUserOrAdmin: Access = ({ req }) => {
  if (isAdminUser(req.user)) return true
  const user = cmsPrincipal(req.user)
  return user && !user.disabled ? { id: { equals: user.id } } : false
}
export const publishedChurches: Access = ({ req }) =>
  isAdminUser(req.user) ? true : { status: { equals: 'active' } }
export const publishedPickupPoints: Access = ({ req }): boolean | Where => {
  if (isAdminUser(req.user)) return true
  const principal = cmsPrincipal(req.user)
  if (principal?.role === 'pickup_operator' && !principal.disabled) {
    const ids = assignedPointIds(principal)
    return ids.length ? { id: { in: ids } } : false
  }
  return { and: [{ status: { equals: 'active' } }, { 'church.status': { equals: 'active' } }] }
}
export const publishedCampaigns: Access = ({ req }): boolean | Where =>
  isAdminUser(req.user)
    ? true
    : {
        and: [
          { status: { in: ['active', 'closed', 'suspended'] } },
          { publishedAt: { exists: true } },
          { 'church.status': { equals: 'active' } },
        ],
      }

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function normalizeBuyingCountry(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toUpperCase()
  return /^[A-Z]{2}$/.test(normalized) ? normalized : null
}

export function safeReturnPath(value: unknown): string {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f\\]/.test(value)) return '/pt'
  return /^\/(pt|en|es|fr)(?:\/|\?|#|$)/.test(value) ? value : '/pt'
}
