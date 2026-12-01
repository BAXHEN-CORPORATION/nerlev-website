import { createRequire } from 'node:module'
import { rootCertificates } from 'node:tls'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cmsDatabasePoolConfig, isCmsConfigured } from '../../src/modules/launch/cms/configuration'

// Use the same installed pg driver as Payload, without creating a pool or opening a connection.
const moduleRequire = createRequire(import.meta.url)
const adapterRequire = createRequire(moduleRequire.resolve('@payloadcms/db-postgres'))
const { Client } = adapterRequire('pg') as {
  Client: new (config: ReturnType<typeof cmsDatabasePoolConfig>) => {
    ssl: unknown
    host: string
    port: number
    database: string
    user: string
    password: string
    connectionParameters: { application_name?: string }
  }
}
const ca = rootCertificates[0]!
const base = 'postgresql://fixture:fixture%2Bpassword@database.example.test:6543/nerlev_fixture'
afterEach(() => vi.unstubAllEnvs())

describe('Payload database custom CA', () => {
  it.each(['require', 'verify-full'])(
    'keeps the explicit CA and full verification after pg parses sslmode=%s',
    (mode) => {
      const config = cmsDatabasePoolConfig(
        `${base}?sslmode=${mode}&application_name=nerlev-tls-test`,
        ca,
      )
      const client = new Client(config)
      expect(new URL(config.connectionString).searchParams.has('sslmode')).toBe(false)
      expect(client.ssl).toEqual({ ca: ca.trim(), rejectUnauthorized: true })
      expect(client.host).toBe('database.example.test')
      expect(client.port).toBe(6543)
      expect(client.database).toBe('nerlev_fixture')
      expect(client.user).toBe('fixture')
      expect(client.password).toBe('fixture+password')
      expect(client.connectionParameters.application_name).toBe('nerlev-tls-test')
    },
  )

  it.each([
    'ssl=0',
    'ssl=no-verify',
    'sslmode=disable',
    'sslmode=no-verify',
    'sslmode=require&uselibpqcompat=true',
  ])(
    'does not allow URI option %s to disable or relax verified TLS when a CA is configured',
    (query) => {
      const config = cmsDatabasePoolConfig(`${base}?${query}`, ca)
      expect(new Client(config).ssl).toEqual({ ca: ca.trim(), rejectUnauthorized: true })
    },
  )

  it('removes SSL file options and direct negotiation that would overwrite the CA while retaining unrelated query values', () => {
    const config = cmsDatabasePoolConfig(
      `${base}?sslmode=verify-full&sslrootcert=must-not-read-ca.pem&sslcert=must-not-read-client.pem&sslkey=must-not-read-key.pem&sslnegotiation=direct&application_name=nerlev%20fixture`,
      ca,
    )
    expect([...new URL(config.connectionString).searchParams.keys()]).toEqual(['application_name'])
    const client = new Client(config)
    expect(client.ssl).toEqual({ ca: ca.trim(), rejectUnauthorized: true })
    expect(client.connectionParameters.application_name).toBe('nerlev fixture')
  })

  it('keeps explicit verification even if PGSSLMODE requests no verification', () => {
    vi.stubEnv('PGSSLMODE', 'no-verify')
    expect(new Client(cmsDatabasePoolConfig(base, ca)).ssl).toEqual({
      ca: ca.trim(),
      rejectUnauthorized: true,
    })
  })

  it('accepts a public PEM supplied with escaped newline characters', () => {
    const config = cmsDatabasePoolConfig(base, ca.replace(/\n/g, '\\n'))
    expect(new Client(config).ssl).toEqual({ ca: ca.trim(), rejectUnauthorized: true })
  })

  it('preserves localhost and the original URI when no CA is provided', () => {
    const local = 'postgresql://localhost:5432/nerlev_local?application_name=local'
    expect(cmsDatabasePoolConfig(local, '')).toEqual({ connectionString: local })
    expect(cmsDatabasePoolConfig(local, '  ')).toEqual({ connectionString: local })
    const remote = `${base}?sslmode=verify-full`
    expect(cmsDatabasePoolConfig(remote, '')).toEqual({ connectionString: remote })
  })

  it('reads the dedicated environment CA without implicitly enabling an absent CMS database', () => {
    vi.stubEnv('PAYLOAD_DATABASE_URL', base + '?sslmode=require')
    vi.stubEnv('PAYLOAD_DATABASE_CA', ca)
    expect(new Client(cmsDatabasePoolConfig()).ssl).toEqual({
      ca: ca.trim(),
      rejectUnauthorized: true,
    })
    vi.stubEnv('PAYLOAD_DATABASE_URL', '')
    vi.stubEnv('PAYLOAD_SECRET', 'a'.repeat(32))
    expect(isCmsConfigured()).toBe(false)
  })

  it.each(['not a PEM', '-----BEGIN PRIVATE KEY-----\nfixture\n-----END PRIVATE KEY-----'])(
    'fails closed for an invalid or private-key CA value',
    (certificate) => {
      expect(() => cmsDatabasePoolConfig(base, certificate)).toThrow('certificado público PEM')
    },
  )
})
