export const NERLEV_CMS_SCHEMA = 'nerlev_cms'

export function cmsDatabaseUrl(): string | undefined {
  // Opt in explicitly: an existing shared Supabase URL must not enable the CMS by accident.
  return process.env.PAYLOAD_DATABASE_URL || undefined
}

export interface CmsDatabasePoolConfig {
  connectionString: string
  ssl?: { ca: string; rejectUnauthorized: true }
}

/** Custom CA must remain authoritative after node-postgres parses the URI. */
export function cmsDatabasePoolConfig(
  connectionString = cmsDatabaseUrl() || 'postgresql://127.0.0.1:1/nerlev_disabled',
  certificate = process.env.PAYLOAD_DATABASE_CA,
): CmsDatabasePoolConfig {
  const ca = certificate
    ?.replace(/\\r\\n|\\n|\\r/g, '\n')
    .replace(/\r\n?/g, '\n')
    .trim()
  // Keep the existing local/disabled configuration when no CA is supplied.
  if (!ca) return { connectionString }
  if (
    !ca.startsWith('-----BEGIN CERTIFICATE-----') ||
    !ca.endsWith('-----END CERTIFICATE-----') ||
    ca.includes('PRIVATE KEY')
  )
    throw new Error('PAYLOAD_DATABASE_CA deve conter o certificado público PEM do provedor.')

  let url: URL
  try {
    url = new URL(connectionString)
    if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error()
  } catch {
    throw new Error('PAYLOAD_DATABASE_URL deve ser uma URI PostgreSQL válida.')
  }
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith('ssl') || key.toLowerCase() === 'uselibpqcompat')
      url.searchParams.delete(key)
  }
  return { connectionString: url.toString(), ssl: { ca, rejectUnauthorized: true } }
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
