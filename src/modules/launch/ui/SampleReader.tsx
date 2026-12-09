'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { Locale } from '@/lib/i18n/routing'
import { launchCopy } from '../content/copy'
import { christmasSample } from '../content/sample'

const labels = {
  pt: {
    page: 'Página',
    spread: 'Dupla',
    text: 'Ler em texto',
    zoom: 'Ampliar',
    previous: 'Anterior',
    next: 'Seguinte',
  },
  en: {
    page: 'Page',
    spread: 'Spread',
    text: 'Read as text',
    zoom: 'Enlarge',
    previous: 'Previous',
    next: 'Next',
  },
  es: {
    page: 'Página',
    spread: 'Doble página',
    text: 'Leer en texto',
    zoom: 'Ampliar',
    previous: 'Anterior',
    next: 'Siguiente',
  },
  fr: {
    page: 'Page',
    spread: 'Double page',
    text: 'Lire le texte',
    zoom: 'Agrandir',
    previous: 'Précédente',
    next: 'Suivante',
  },
}
export function SampleReader({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    l = labels[locale]
  const [page, setPage] = useState(0),
    [mode, setMode] = useState<'page' | 'spread' | 'text'>('page'),
    [zoom, setZoom] = useState(false),
    [imageError, setImageError] = useState(false)
  const zoomDialog = useRef<HTMLDialogElement>(null)
  const index = Math.floor(page / 2),
    side = page % 2 === 0 ? 0 : 1,
    spread = christmasSample[index] ?? christmasSample[0]
  useEffect(() => {
    const dialog = zoomDialog.current
    if (zoom && !dialog?.open) dialog?.showModal()
    else if (!zoom && dialog?.open) dialog.close()
  }, [zoom])
  function move(delta: number) {
    setPage(Math.max(0, Math.min(5, page + delta)))
    setImageError(false)
  }
  return (
    <div
      className="sample-reader stack stack--lg"
      onKeyDown={(event) => {
        if (event.target === event.currentTarget) {
          if (event.key === 'ArrowRight') move(mode === 'spread' ? 2 : 1)
          if (event.key === 'ArrowLeft') move(mode === 'spread' ? -2 : -1)
        }
      }}
      tabIndex={0}
      aria-label={c.sample}
    >
      <div className="reader-controls">
        <div className="pseg" role="group" aria-label={c.options}>
          {(['page', 'spread', 'text'] as const).map((value) => (
            <button
              className="btn btn--secondary btn--sm"
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              key={value}
            >
              {l[value]}
            </button>
          ))}
        </div>
        <button
          className="btn btn--secondary btn--sm"
          type="button"
          onClick={() => setZoom(true)}
          disabled={mode === 'text'}
        >
          {l.zoom}
        </button>
      </div>
      <p className="reader-position" aria-live="polite">
        {mode === 'spread'
          ? `${l.spread} ${index + 1} · ${spread.pages[0]}–${spread.pages[1]}`
          : `${l.page} ${spread.pages[side]}`}{' '}
        / 36 · PT
      </p>
      {mode === 'text' ? (
        <div className="panel sample-transcription" lang="pt">
          <h2>
            {l.page} {spread.pages[side]}
          </h2>
          {spread.text[side].length ? (
            spread.text[side].map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <p className="small muted">{spread.alt}</p>
          )}
        </div>
      ) : imageError ? (
        <div className="notice notice--error" role="status">
          <p>{spread.alt}</p>
          <div className="notice__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setImageError(false)}
            >
              {c.retry}
            </button>
          </div>
        </div>
      ) : (
        <div className={`sample-art ${mode === 'page' ? 'sample-art--page' : ''}`}>
          <Image
            key={`${index}-${side}-${mode}`}
            src={spread.src}
            alt={spread.alt}
            width={2400}
            height={1218}
            sizes={
              mode === 'page' ? '(max-width:899px) 200vw,1100px' : '(max-width:1240px) 100vw,1200px'
            }
            className={mode === 'page' && side === 1 ? 'sample-art__right' : ''}
            onError={() => setImageError(true)}
            priority
          />
        </div>
      )}
      <div className="reader-controls">
        <button
          type="button"
          className="btn btn--secondary"
          disabled={page === 0}
          onClick={() => move(mode === 'spread' ? -2 : -1)}
        >
          ← {l.previous}
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={mode === 'spread' ? index === 2 : page === 5}
          onClick={() => move(mode === 'spread' ? 2 : 1)}
        >
          {l.next} →
        </button>
      </div>
      <div className="thumbs">
        {christmasSample.map((item, i) => (
          <button
            className="thumb__btn"
            type="button"
            key={item.src}
            aria-pressed={i === index}
            onClick={() => {
              setPage(i * 2)
              setImageError(false)
            }}
          >
            <span className="thumb__img">
              <Image
                src={item.small}
                alt=""
                width={1200}
                height={609}
                sizes="(max-width:599px) 29vw,360px"
              />
            </span>
            <span className="thumb__label">
              {l.spread} {i + 1} · {item.pages[0]}–{item.pages[1]}
            </span>
          </button>
        ))}
      </div>
      <details className="sample-text-alternative">
        <summary>{l.text} · PT</summary>
        <div lang="pt" className="stack">
          {christmasSample.map((item) => (
            <section key={item.src}>
              <h3>{item.pages.join('–')}</h3>
              {item.text.flat().map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </details>
      <dialog
        ref={zoomDialog}
        className="sample-zoom"
        aria-label={l.zoom}
        onCancel={() => setZoom(false)}
        onClose={() => setZoom(false)}
      >
        <button className="btn btn--light" type="button" onClick={() => setZoom(false)}>
          {c.close}
        </button>
        {zoom && <Image src={spread.src} alt={spread.alt} width={2400} height={1218} unoptimized />}
      </dialog>
    </div>
  )
}
