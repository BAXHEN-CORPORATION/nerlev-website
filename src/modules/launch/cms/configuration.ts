export const NERLEV_CMS_SCHEMA = 'nerlev_cms'

export function cmsDatabaseUrl(): string | undefined {
  // Opt in explicitly: an existing shared Supabase URL must not enable the CMS by accident.
  return process.env.PAYLOAD_DATABASE_URL || undefined
}

export function isCmsConfigured(): boolean {
  const connection = cmsDatabaseUrl()
  const secret = process.env.PAYLOAD_SECRET
  return !!connection && /^postgres(?:ql)?:\/\//.test(connection) && !!secret && secret.length >= 32
}

export function isPublicFirstRegistrationPath(pathname: string): boolean {
  let decoded = pathname
  for (let index = 0; index < 4; index++) {
    try {
      const next = decodeURIComponent(decoded)
      if (next === decoded) break
      decoded = next
    } catch {
      return true
    }
  }
  return /\/users\/first-register\/?$/.test(decoded)
}
