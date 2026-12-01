import { getLocale } from 'next-intl/server'
import { isValidLocale } from '@/lib/i18n/routing'
import { SiteFrame } from '@/modules/launch/ui/SiteFrame'
import { UnavailablePage } from '@/modules/launch/ui/PublicPages'
export default async function NotFound() {
  const selected = await getLocale()
  const locale = isValidLocale(selected) ? selected : 'en'
  return (
    <SiteFrame locale={locale}>
      <UnavailablePage locale={locale} />
    </SiteFrame>
  )
}
