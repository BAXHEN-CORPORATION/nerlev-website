import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { ServerFunctionClient } from 'payload'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import '@payloadcms/next/css'
import config from '@payload-config'
import { isCmsConfigured } from '@/modules/launch/cms/configuration'
import { importMap } from './admin/importMap'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Gestão NerLev',
  robots: { index: false, follow: false },
}

const serverFunction: ServerFunctionClient = async (args) => {
  'use server'
  if (!isCmsConfigured()) throw new Error('Gestão indisponível.')
  return handleServerFunctions({ ...args, config, importMap })
}

export default function PayloadLayout({ children }: { children: ReactNode }) {
  if (!isCmsConfigured())
    return (
      <html lang="pt">
        <body>
          <main
            style={{ margin: '4rem auto', maxWidth: 680, padding: 24, fontFamily: 'system-ui' }}
          >
            <h1>Gestão NerLev</h1>
            <p>
              O painel ainda não está configurado. O site permanece em preparação e nenhuma compra é
              habilitada por esta página.
            </p>
            <p>
              Configure a conexão dedicada ao schema NerLev, o segredo de autenticação e as
              migrações num ambiente de teste. O administrador inicial é criado pelo script de
              bootstrap.
            </p>
            <Link href="/pt">Voltar ao site</Link>
          </main>
        </body>
      </html>
    )
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  )
}
