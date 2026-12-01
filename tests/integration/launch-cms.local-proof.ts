/** Explicit manual proof against the disposable localhost fixture only. Never part of the unit suite. */
import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { getPayload } from 'payload'
import type { PostgresAdapter } from '@payloadcms/db-postgres'
import config from '../../src/payload.config'
import { createPayloadLaunchDirectory } from '../../src/modules/launch/infrastructure/payload-directory'
import { toPublicPickupPoint } from '../../src/modules/launch/cms/public-data'
import {
  CONFIRMED_CHURCH_KEY,
  CONFIRMED_POINT_KEY,
  confirmedPreviewCampaign,
} from '../../src/modules/launch/cms/seed-data'

async function main() {
  const connection = new URL(process.env.PAYLOAD_DATABASE_URL || 'http://invalid')
  if (
    process.env.NERLEV_CMS_LOCAL_PROOF !== 'true' ||
    connection.hostname !== '127.0.0.1' ||
    connection.port !== '55432' ||
    connection.pathname !== '/postgres'
  )
    throw new Error('Only the explicitly enabled disposable 127.0.0.1:55432 fixture is allowed.')
  const password = process.env.NERLEV_CMS_QA_PASSWORD
  const output = process.env.NERLEV_CMS_LOCAL_PROOF_OUTPUT
  if (!password || password.length < 14 || !output)
    throw new Error('Set a local test-only password and an evidence output path.')
  if (process.env.RESEND_API_KEY || process.env.PAYLOAD_EMAIL_FROM)
    throw new Error('Outbound email must be disabled for this proof.')
  const payload = await getPayload({ config })
  const checks: string[] = []
  const check = (name: string, condition: unknown) => {
    if (!condition) throw new Error(`Failed: ${name}`)
    checks.push(name)
  }
  const denied = async (name: string, action: () => Promise<unknown>) => {
    let rejected = false
    try {
      await action()
    } catch {
      rejected = true
    }
    check(name, rejected)
  }
  const pool = (payload.db as unknown as PostgresAdapter).pool
  const schemaSignature = async () => {
    const result = await pool.query(
      `select n.nspname, c.relname, c.relkind, a.attname, a.atttypid, a.attnotnull from pg_catalog.pg_namespace n join pg_catalog.pg_class c on c.relnamespace=n.oid left join pg_catalog.pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped where n.nspname in ('public','nerlev') order by n.nspname,c.relname,c.relkind,a.attnum`,
    )
    return createHash('sha256').update(JSON.stringify(result.rows)).digest('hex')
  }
  const before = await schemaSignature()
  try {
    const administrators = await payload.find({
      collection: 'users',
      overrideAccess: true,
      depth: 0,
      limit: 1,
      where: { email: { equals: 'cms-proof@example.invalid' } },
    })
    check('explicit bootstrap created one local administrator', administrators.docs.length === 1)
    const ownerDoc = await payload.update({
      collection: 'users',
      id: administrators.docs[0]!.id,
      overrideAccess: true,
      depth: 0,
      data: { password },
    })
    const owner = { ...ownerDoc, collection: 'users' as const }
    const churches = await payload.find({
      collection: 'churches',
      overrideAccess: true,
      depth: 0,
      where: { externalKey: { equals: CONFIRMED_CHURCH_KEY } },
    })
    const points = await payload.find({
      collection: 'pickup-points',
      overrideAccess: true,
      depth: 0,
      where: { externalKey: { equals: CONFIRMED_POINT_KEY } },
    })
    const campaigns = await payload.find({
      collection: 'campaigns',
      overrideAccess: true,
      depth: 0,
      where: { externalKey: { equals: confirmedPreviewCampaign.key } },
    })
    check(
      'seed contains exactly the confirmed church, point and campaign',
      churches.docs.length === 1 && points.docs.length === 1 && campaigns.docs.length === 1,
    )
    const churchId = churches.docs[0]!.id,
      pointId = points.docs[0]!.id,
      campaignId = campaigns.docs[0]!.id
    await payload.update({
      collection: 'campaigns',
      id: campaignId,
      overrideAccess: false,
      user: owner,
      data: { status: 'draft' },
    })
    await payload.update({
      collection: 'pickup-points',
      id: pointId,
      overrideAccess: false,
      user: owner,
      data: { status: 'draft' },
    })
    await payload.update({
      collection: 'churches',
      id: churchId,
      overrideAccess: false,
      user: owner,
      data: {
        status: 'draft',
        privateContact: 'local-private-contact',
        internalNotes: 'local-private-note',
      },
    })
    const publicDrafts = await payload.find({
      collection: 'churches',
      overrideAccess: false,
      where: { externalKey: { equals: CONFIRMED_CHURCH_KEY } },
    })
    check('anonymous reader cannot see draft church', publicDrafts.docs.length === 0)
    await denied('anonymous caller cannot create a church', () =>
      payload.create({
        collection: 'churches',
        overrideAccess: false,
        data: {
          externalKey: 'unauthorized-local-church',
          name: 'Unauthorized',
          slug: 'unauthorized',
          status: 'draft',
        },
      }),
    )
    await denied('pickup activation requires a participating active church', () =>
      payload.update({
        collection: 'pickup-points',
        id: pointId,
        overrideAccess: false,
        user: owner,
        data: { status: 'active' },
      }),
    )
    await payload.update({
      collection: 'churches',
      id: churchId,
      overrideAccess: false,
      user: owner,
      data: { status: 'active' },
    })
    await payload.update({
      collection: 'pickup-points',
      id: pointId,
      overrideAccess: false,
      user: owner,
      data: { status: 'active' },
    })
    await payload.update({
      collection: 'campaigns',
      id: campaignId,
      overrideAccess: false,
      user: owner,
      data: { status: 'active' },
    })
    const publicChurch = (
      await payload.find({
        collection: 'churches',
        overrideAccess: false,
        where: { externalKey: { equals: CONFIRMED_CHURCH_KEY } },
      })
    ).docs[0]
    check(
      'public church omits internal notes and private contact',
      !!publicChurch &&
        !('internalNotes' in publicChurch) &&
        !('privateContact' in publicChurch) &&
        !('participationConfirmed' in publicChurch),
    )
    const directory = createPayloadLaunchDirectory()
    check(
      'published point is available in canonical directory',
      (await directory.getPickupPoint(CONFIRMED_POINT_KEY))?.address.line1 ===
        'Estrada da Graça, 192',
    )
    check(
      'published campaign resolves stable public slug',
      (await directory.getCampaign('unanimis-setubal'))?.suggestedPickupPointKey ===
        CONFIRMED_POINT_KEY,
    )
    const currentPoint = await payload.findByID({
      collection: 'pickup-points',
      id: pointId,
      overrideAccess: true,
      depth: 1,
    })
    check(
      'public projection strips DB identity and internal notes',
      !!toPublicPickupPoint(currentPoint) &&
        !('id' in toPublicPickupPoint(currentPoint)!) &&
        !('internalNotes' in toPublicPickupPoint(currentPoint)!),
    )
    let secondChurch = (
      await payload.find({
        collection: 'churches',
        overrideAccess: true,
        depth: 0,
        where: { externalKey: { equals: 'local-proof-church-b' } },
      })
    ).docs[0]
    if (!secondChurch)
      secondChurch = await payload.create({
        collection: 'churches',
        overrideAccess: false,
        user: owner,
        data: {
          externalKey: 'local-proof-church-b',
          name: 'Igreja de teste local B',
          slug: 'local-proof-church-b',
          country: 'PT',
          city: 'Localidade de teste',
          promotesCampaign: true,
          providesPickup: true,
          participationConfirmed: true,
          status: 'active',
        },
      })
    let secondPoint = (
      await payload.find({
        collection: 'pickup-points',
        overrideAccess: true,
        depth: 0,
        where: { externalKey: { equals: 'local-proof-point-b' } },
      })
    ).docs[0]
    if (!secondPoint)
      secondPoint = await payload.create({
        collection: 'pickup-points',
        overrideAccess: false,
        user: owner,
        data: {
          externalKey: 'local-proof-point-b',
          name: 'Ponto de teste local B',
          church: secondChurch.id,
          country: 'PT',
          city: 'Localidade de teste',
          addressLine1: 'Endereço exclusivamente de teste',
          addressConfirmed: true,
          instructions: 'Marcação de teste após aviso.',
          appointmentMode: 'after_ready_notice',
          status: 'active',
        },
      })
    let operatorDoc = (
      await payload.find({
        collection: 'users',
        overrideAccess: true,
        depth: 0,
        where: { email: { equals: 'pickup-proof@example.invalid' } },
      })
    ).docs[0]
    if (!operatorDoc)
      operatorDoc = await payload.create({
        collection: 'users',
        overrideAccess: false,
        user: owner,
        data: {
          email: 'pickup-proof@example.invalid',
          password,
          role: 'pickup_operator',
          assignedPickupPoints: [pointId],
          disabled: false,
        },
      })
    else
      operatorDoc = await payload.update({
        collection: 'users',
        id: operatorDoc.id,
        overrideAccess: false,
        user: owner,
        depth: 0,
        data: { password, assignedPickupPoints: [pointId], disabled: false },
      })
    const operator = { ...operatorDoc, collection: 'users' as const }
    const operatorPoints = await payload.find({
      collection: 'pickup-points',
      overrideAccess: false,
      user: operator,
      depth: 0,
    })
    check(
      'operator reads only assigned point',
      operatorPoints.docs.length === 1 && operatorPoints.docs[0]!.id === pointId,
    )
    await denied('operator cannot update its point', () =>
      payload.update({
        collection: 'pickup-points',
        id: pointId,
        overrideAccess: false,
        user: operator,
        data: { name: 'Unauthorized' },
      }),
    )
    await denied('operator cannot elevate its role', () =>
      payload.update({
        collection: 'users',
        id: operator.id,
        overrideAccess: false,
        user: operator,
        data: { role: 'admin' },
      }),
    )
    await denied('operator cannot create an administrator', () =>
      payload.create({
        collection: 'users',
        overrideAccess: false,
        user: operator,
        data: { email: 'unauthorized@example.invalid', password, role: 'admin' },
      }),
    )
    await denied('operator cannot read private global settings', () =>
      payload.findGlobal({ slug: 'launch-settings', overrideAccess: false, user: operator }),
    )
    await denied('anonymous reader cannot read private global settings', () =>
      payload.findGlobal({ slug: 'launch-settings', overrideAccess: false }),
    )
    const login = await payload.login({
      collection: 'users',
      data: { email: 'pickup-proof@example.invalid', password },
    })
    check(
      'local operator login issues a token',
      typeof login.token === 'string' && login.token.length > 20,
    )
    const authentication = await payload.auth({
      headers: new Headers({
        cookie: `nerlev-token=${login.token}`,
        origin: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      }),
    })
    check('Payload authenticates the server cookie', authentication.user?.id === operator.id)
    const crossOrigin = await payload.auth({
      headers: new Headers({
        cookie: `nerlev-token=${login.token}`,
        origin: 'https://not-authorized.example.invalid',
      }),
    })
    check('cookie authentication rejects an unrelated origin', !crossOrigin.user)
    await denied('last active administrator cannot be suspended', () =>
      payload.update({
        collection: 'users',
        id: owner.id,
        overrideAccess: false,
        user: owner,
        data: { disabled: true },
      }),
    )
    await payload.update({
      collection: 'churches',
      id: churchId,
      overrideAccess: false,
      user: owner,
      data: { status: 'suspended' },
    })
    check(
      'suspending a church removes its point from public reads',
      (await directory.getPickupPoint(CONFIRMED_POINT_KEY)) === null,
    )
    await payload.update({
      collection: 'churches',
      id: churchId,
      overrideAccess: false,
      user: owner,
      data: { status: 'active' },
    })
    await denied('published campaign slug cannot change silently', () =>
      payload.update({
        collection: 'campaigns',
        id: campaignId,
        overrideAccess: false,
        user: owner,
        data: { slug: 'changed-public-qr' },
      }),
    )
    await payload.updateGlobal({
      slug: 'launch-settings',
      overrideAccess: false,
      user: owner,
      data: {
        publicationStatus: 'published',
        offer: {
          status: 'draft',
          privacyVersion: 'local-proof-privacy-2026-11-23',
          legalReady: false,
          paymentEnabled: false,
        },
      },
    })
    await denied('payment cannot activate with incomplete final conditions', () =>
      payload.updateGlobal({
        slug: 'launch-settings',
        overrideAccess: false,
        user: owner,
        data: { offer: { paymentEnabled: true } },
      }),
    )
    await denied('published offer cannot diverge from the confirmed EUR10 price', () =>
      payload.updateGlobal({
        slug: 'launch-settings',
        overrideAccess: false,
        user: owner,
        data: { offer: { unitAmountMinor: 1200 } },
      }),
    )
    check(
      'published draft allows no paid checkout',
      (await directory.getOffer())?.paymentEnabled === false,
    )
    const beforePartnerCount = (
      await payload.count({ collection: 'partner-requests', overrideAccess: true })
    ).totalDocs
    await denied('anonymous API cannot create partner records directly', () =>
      payload.create({
        collection: 'partner-requests',
        overrideAccess: false,
        data: {
          reference: 'unauthorized',
          organisationName: 'Unknown',
          contactName: 'Unknown',
          email: 'unknown@example.invalid',
          city: 'Test',
          locale: 'pt',
          message: 'Not allowed',
          status: 'new',
        },
      }),
    )
    check(
      'rejected direct create did not persist',
      (await payload.count({ collection: 'partner-requests', overrideAccess: true })).totalDocs ===
        beforePartnerCount,
    )
    const after = await schemaSignature()
    check('public and operational schema signatures unchanged', before === after)
    const evidence = {
      date: '2026-11-23',
      environment: 'disposable localhost PGlite Postgres socket',
      endpoint: '127.0.0.1:55432',
      remoteDatabaseUsed: false,
      emailsSent: false,
      checkoutEnabled: false,
      checksPassed: checks.length,
      checks,
      schemaSignatureBefore: before,
      schemaSignatureAfter: after,
    }
    await writeFile(output, JSON.stringify(evidence, null, 2) + '\n')
    console.info(JSON.stringify({ ok: true, checksPassed: checks.length, evidence: output }))
  } finally {
    await payload.destroy()
  }
}

void main().catch((error) => {
  const message = error instanceof Error ? error.message : 'Unknown error'
  const password = process.env.NERLEV_CMS_QA_PASSWORD || 'not-configured'
  console.error(
    message
      .replaceAll(password, '[test password]')
      .replace(/postgres(?:ql)?:\/\/[^\s]+/g, '[connection]'),
  )
  process.exitCode = 1
})
