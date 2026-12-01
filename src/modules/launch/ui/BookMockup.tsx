import type { CSSProperties } from 'react'
import type { Locale } from '@/lib/i18n/routing'
import { launchCopy } from '../content/copy'
import { Media } from './Media'

export function BookMockup({ locale, priority = false }: { locale: Locale; priority?: boolean }) {
  const c = launchCopy(locale)
  return (
    <div className="book3d" style={{ '--w': 'clamp(220px, 62vw, 360px)' } as CSSProperties}>
      <div className="book3d__in">
        <span className="book3d__back" aria-hidden="true" />
        <div className="book3d__cover">
          <Media
            src="/books/s01/cover-candidate-1200.jpg"
            alt={`${c.bookTitle} — ${c.bookSubtitle}`}
            width={1200}
            height={1218}
            sizes="(max-width:899px) 70vw,420px"
            priority={priority}
            retryLabel={c.retry}
          />
        </div>
        <span className="book3d__pages" aria-hidden="true" />
      </div>
    </div>
  )
}
