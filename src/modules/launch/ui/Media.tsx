'use client'

import Image from 'next/image'
import { useState } from 'react'

export function Media({
  src,
  alt,
  width,
  height,
  priority = false,
  sizes = '100vw',
  className = '',
  retryLabel = 'Tentar novamente',
}: {
  src: string
  alt: string
  width: number
  height: number
  priority?: boolean
  sizes?: string
  className?: string
  retryLabel?: string
}) {
  const [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0)
  return (
    <div className={`media ${className}`}>
      {!error ? (
        <Image
          key={attempt}
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          onError={() => setError(true)}
        />
      ) : (
        <div className="image-error" role="status">
          <p>{alt}</p>
          <button
            className="btn btn--secondary btn--sm"
            type="button"
            onClick={() => {
              setAttempt(attempt + 1)
              setError(false)
            }}
          >
            {retryLabel}
          </button>
        </div>
      )}
    </div>
  )
}
