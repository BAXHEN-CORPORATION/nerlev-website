import type { Metadata } from 'next'
import { Fraunces, Inter, Lora, Montserrat, Playfair_Display } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { isValidLocale, routing } from '@/lib/i18n/routing'
import { PostHogProvider } from '@/modules/analytics/ui'
import { ConsentBanner } from '@/modules/analytics/ui/ConsentBanner'
import { siteUrl } from '@/shared/seo/site-url'
import '../../globals.css'

const fraunces = Fraunces({ variable: '--font-display', subsets: ['latin'] })
const inter = Inter({ variable: '--font-body', subsets: ['latin'] })
const display = Playfair_Display({ variable: '--font-launch-display', subsets: ['latin'] })
const text = Lora({ variable: '--font-launch-text', subsets: ['latin'] })
const ui = Montserrat({ variable: '--font-launch-ui', subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'NerLev', template: '%s · NerLev' },
  description: 'Light for growing hearts.',
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!isValidLocale(locale)) notFound()
  setRequestLocale(locale)
  const messages = await getMessages()
  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${inter.variable} ${display.variable} ${text.variable} ${ui.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <NextIntlClientProvider messages={messages}>
          <PostHogProvider>{children}</PostHogProvider>
          <ConsentBanner locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
