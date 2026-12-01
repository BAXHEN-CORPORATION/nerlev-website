import { getPayload } from 'payload'
import { z } from 'zod'
import config from '../src/payload.config'
import { isCmsConfigured } from '../src/modules/launch/cms/configuration'

async function main() {
  if (!process.argv.includes('--confirm'))
    throw new Error('Bootstrap exige --confirm e um ambiente conferido.')
  if (!isCmsConfigured()) throw new Error('Configure PAYLOAD_DATABASE_URL e PAYLOAD_SECRET.')
  const input = z
    .object({ email: z.email(), password: z.string().min(14).max(256) })
    .parse({
      email: process.env.NERLEV_BOOTSTRAP_ADMIN_EMAIL,
      password: process.env.NERLEV_BOOTSTRAP_ADMIN_PASSWORD,
    })
  const payload = await getPayload({ config })
  try {
    const existing = await payload.count({
      collection: 'users',
      overrideAccess: true,
      where: { and: [{ role: { equals: 'admin' } }, { disabled: { not_equals: true } }] },
    })
    if (existing.totalDocs) {
      console.info('Já existe administrador ativo. Nenhuma credencial foi alterada.')
      return
    }
    await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: { email: input.email, password: input.password, role: 'admin', disabled: false },
    })
    console.info(
      'Administrador inicial criado. Remova as variáveis de bootstrap do ambiente após a configuração.',
    )
  } finally {
    delete process.env.NERLEV_BOOTSTRAP_ADMIN_PASSWORD
    await payload.destroy()
  }
}

void main().catch(() => {
  console.error(
    'Bootstrap não concluído. Confira o ambiente, as migrações e os dados de entrada; credenciais não serão exibidas.',
  )
  process.exitCode = 1
})
