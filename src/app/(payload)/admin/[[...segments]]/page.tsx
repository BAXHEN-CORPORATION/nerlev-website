import type { Metadata } from 'next'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import config from '@payload-config'
import { isCmsConfigured } from '@/modules/launch/cms/configuration'
import { importMap } from '../importMap'

type Args = {
  params: Promise<{ segments?: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function pageArgs({ params, searchParams }: Args) {
  return {
    params: params.then((value) => ({ segments: value.segments || [] })),
    searchParams: searchParams.then((value) =>
      Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, string | string[]] => entry[1] !== undefined,
        ),
      ),
    ),
  }
}

export async function generateMetadata(args: Args): Promise<Metadata> {
  if (!isCmsConfigured())
    return { title: 'Gestão NerLev em preparação', robots: { index: false, follow: false } }
  return generatePageMetadata({ config, ...pageArgs(args) })
}

export default async function AdminPage(args: Args) {
  if (!isCmsConfigured()) return null
  const { segments } = await args.params
  if (segments?.[0] === 'create-first-user')
    return (
      <main style={{ padding: 32 }}>
        <h1>Preparar acesso de gestão</h1>
        <p>
          A primeira conta é criada pelo administrador no ambiente do servidor. O registo público
          está desativado.
        </p>
      </main>
    )
  return RootPage({ config, importMap, ...pageArgs(args) })
}
