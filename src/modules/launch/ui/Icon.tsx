import type { SVGProps } from 'react'

const paths: Record<string, string> = {
  book: 'M4 3h6a3 3 0 0 1 3 3v15a4 4 0 0 0-4-2H3V4a1 1 0 0 1 1-1Zm16 0h-4a3 3 0 0 0-3 3v15a4 4 0 0 1 4-2h4V4a1 1 0 0 0-1-1Z',
  church: 'M3 21V10l9-5 9 5v11H3Zm6 0v-7h6v7M12 1v5M9 3h6',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18Z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  check: 'm5 12 4 4 10-10',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  heart:
    'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  mail: 'M3 5h18v14H3V5Zm0 1 9 7 9-7',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  alert: 'm12 3 10 18H2L12 3Zm0 6v5m0 3v1',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z',
}
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="ico" {...props}>
      <path d={paths[name] ?? paths.book} />
    </svg>
  )
}
