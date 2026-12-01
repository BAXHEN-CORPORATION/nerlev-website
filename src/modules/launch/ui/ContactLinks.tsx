import { publicSite } from '../content/site'

export function ContactLinks() {
  return (
    <>
      <a href={`mailto:${publicSite.email}`}>{publicSite.email}</a>
      <span aria-hidden="true"> · </span>
      <a href={publicSite.whatsappUrl} target="_blank" rel="noopener noreferrer">
        WhatsApp {publicSite.whatsapp}
      </a>
    </>
  )
}
