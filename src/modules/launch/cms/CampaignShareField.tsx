'use client'

import Image from 'next/image'
import { useEffect, useId, useMemo, useState } from 'react'
import { useFormFields } from '@payloadcms/ui'
import QRCode from 'qrcode'

export function CampaignShareField() {
  const slug = useFormFields(([fields]) => fields.slug?.value)
  const link = useMemo(() => {
    const safeSlug = typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : ''
    return safeSlug
      ? new URL(
          `/pt/igrejas/${safeSlug}/natal`,
          process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        ).toString()
      : ''
  }, [slug])
  const [qr, setQr] = useState({ link: '', src: '' })
  const [message, setMessage] = useState({ link: '', text: '' })
  const id = useId()
  useEffect(() => {
    let active = true
    if (link)
      void QRCode.toDataURL(link, { width: 240, margin: 2, errorCorrectionLevel: 'M' })
        .then((src) => {
          if (active) setQr({ link, src })
        })
        .catch(() => {
          if (active)
            setMessage({
              link,
              text: 'Não foi possível gerar o QR. A ligação continua disponível.',
            })
        })
    return () => {
      active = false
    }
  }, [link])
  return (
    <div style={{ marginBlock: 24 }}>
      <label htmlFor={id}>Ligação pública da campanha</label>
      <p>
        Publique e confirme a campanha antes de divulgar. Este QR identifica a divulgação; não
        autoriza levantar livros.
      </p>
      <input id={id} value={link} readOnly style={{ width: '100%', padding: 12 }} />
      {link && (
        <p>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard
                .writeText(link)
                .then(() => setMessage({ link, text: 'Ligação copiada.' }))
                .catch(() => setMessage({ link, text: 'Copie a ligação do campo acima.' }))
            }}
          >
            Copiar ligação
          </button>
        </p>
      )}
      {qr.link === link && qr.src && (
        <div>
          <Image
            src={qr.src}
            alt="QR da ligação pública da campanha"
            width={240}
            height={240}
            unoptimized
          />
          <p>
            <a href={qr.src} download="campanha-nerlev-qr.png">
              Guardar QR
            </a>
          </p>
        </div>
      )}
      <p role="status">{message.link === link ? message.text : ''}</p>
    </div>
  )
}
