import { getPayload } from 'payload'
import config from '../src/payload.config'
import { isCmsConfigured } from '../src/modules/launch/cms/configuration'
import {
  confirmedPreviewCampaign,
  initialChurchData,
  initialLaunchSettings,
  initialPointData,
} from '../src/modules/launch/cms/seed-data'

async function main() {
  if (!process.argv.includes('--confirm'))
    throw new Error(
      'Use --confirm depois de conferir o ambiente e as migrações. Nenhum dado foi escrito.',
    )
  if (!isCmsConfigured())
    throw new Error('Defina PAYLOAD_DATABASE_URL e PAYLOAD_SECRET no ambiente do processo.')
  const payload = await getPayload({ config })
  try {
    const churches = await payload.find({
      collection: 'churches',
      where: { externalKey: { equals: initialChurchData.externalKey } },
      limit: 1,
      overrideAccess: true,
      depth: 0,
    })
    const church =
      churches.docs[0] ||
      (await payload.create({
        collection: 'churches',
        data: initialChurchData,
        overrideAccess: true,
      }))
    const points = await payload.find({
      collection: 'pickup-points',
      where: { externalKey: { equals: initialPointData.externalKey } },
      limit: 1,
      overrideAccess: true,
      depth: 0,
    })
    const point =
      points.docs[0] ||
      (await payload.create({
        collection: 'pickup-points',
        data: { ...initialPointData, church: church.id },
        overrideAccess: true,
      }))
    const campaigns = await payload.find({
      collection: 'campaigns',
      where: { externalKey: { equals: confirmedPreviewCampaign.key } },
      limit: 1,
      overrideAccess: true,
      depth: 0,
    })
    if (!campaigns.docs.length)
      await payload.create({
        collection: 'campaigns',
        overrideAccess: true,
        data: {
          externalKey: confirmedPreviewCampaign.key,
          name: 'Natal de Davi — Unanimis Setúbal',
          slug: confirmedPreviewCampaign.slug,
          church: church.id,
          pickupPoint: point.id,
          bookCode: 'S01',
          editionLanguage: 'pt',
          status: 'draft',
        },
      })
    const settings = await payload.findGlobal({
      slug: 'launch-settings',
      overrideAccess: true,
      depth: 0,
    })
    if (!settings.createdAt && !settings.updatedAt)
      await payload.updateGlobal({
        slug: 'launch-settings',
        data: initialLaunchSettings,
        overrideAccess: true,
      })
    console.info(
      'Cadastros reais preparados em rascunho. Registros existentes foram preservados. Nenhuma compra, conta local ou disponibilidade foi criada.',
    )
  } finally {
    await payload.destroy()
  }
}

void main().catch(() => {
  console.error(
    'Seed não concluído. Confira a conexão, as migrações e a autorização do ambiente; nenhum segredo será exibido.',
  )
  process.exitCode = 1
})
