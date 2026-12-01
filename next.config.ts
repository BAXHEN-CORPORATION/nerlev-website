import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { withPayload } from '@payloadcms/next/withPayload'

const withNextIntl = createNextIntlPlugin('./src/lib/i18n/request.ts')
const nextConfig: NextConfig = {
  poweredByHeader: false,
}

export default withPayload(withNextIntl(nextConfig))
