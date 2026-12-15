'use client'

import { useMemo, useSyncExternalStore } from 'react'
import type { CartLineInput } from '../domain/types'

const key = 'nerlev-store-cart-v1'
const eventName = 'nerlev-store-cart-changed'
const empty = '[]'
export function parseStoreCart(raw: string | null): CartLineInput[] {
  if (!raw || raw.length > 20000) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value) || value.length > 100) return []
    const lines: CartLineInput[] = []
    for (const item of value) {
      if (
        !item ||
        typeof item !== 'object' ||
        typeof item.sku !== 'string' ||
        !/^[a-zA-Z0-9._-]{1,80}$/.test(item.sku) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20 ||
        lines.some((line) => line.sku === item.sku)
      )
        return []
      lines.push({ sku: item.sku, quantity: item.quantity })
    }
    return lines.reduce((total, line) => total + line.quantity, 0) <= 100 ? lines : []
  } catch {
    return []
  }
}
function snapshot() {
  try {
    return JSON.stringify(parseStoreCart(localStorage.getItem(key)))
  } catch {
    return empty
  }
}
function subscribe(callback: () => void) {
  const changed = (event: StorageEvent) => {
    if (!event.key || event.key === key) callback()
  }
  window.addEventListener('storage', changed)
  window.addEventListener(eventName, callback)
  return () => {
    window.removeEventListener('storage', changed)
    window.removeEventListener(eventName, callback)
  }
}
export function writeStoreCart(lines: CartLineInput[]): 'saved' | 'limit' | 'storage' {
  const serialized = JSON.stringify(lines)
  const clean = parseStoreCart(serialized)
  if (clean.length !== lines.length) return 'limit'
  try {
    localStorage.setItem(key, JSON.stringify(clean))
    window.dispatchEvent(new Event(eventName))
    return 'saved'
  } catch {
    return 'storage'
  }
}
export function addStoreCart(sku: string, quantity: number) {
  const lines = parseStoreCart(snapshot()),
    existing = lines.find((line) => line.sku === sku)
  if (existing) existing.quantity += quantity
  else lines.push({ sku, quantity })
  return writeStoreCart(lines)
}
export function useStoreCart() {
  const value = useSyncExternalStore(subscribe, snapshot, () => empty)
  const lines = useMemo(() => parseStoreCart(value), [value])
  return {
    lines,
    fingerprint: value,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    write: writeStoreCart,
  }
}
