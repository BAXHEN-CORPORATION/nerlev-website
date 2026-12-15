'use client'

import './store.css'
import Link from 'next/link'
import type { StoreLocale } from '../domain/types'
import { storeCopy } from '../content/copy'
import { useStoreCart } from './cart-state'

export function StoreCartLink({ locale }: { locale: StoreLocale }) {
  const { count } = useStoreCart(),
    c = storeCopy(locale)
  return (
    <Link className="store-cart-link" href={`/${locale}/loja/carrinho`}>
      <span>{c.cart}</span>
      <span aria-live="polite">({count})</span>
    </Link>
  )
}
