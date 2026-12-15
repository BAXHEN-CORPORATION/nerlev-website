import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addStoreCart,
  parseStoreCart,
  useStoreCart,
  writeStoreCart,
} from '../../src/modules/store/ui/cart-state'
import type { CartLineInput } from '../../src/modules/store/domain/types'

const storage = new Map<string, string>()
const cartKey = 'nerlev-store-cart-v1'
beforeEach(() => {
  storage.clear()
  vi.stubGlobal('localStorage', {
    getItem: vi.fn((key: string) => storage.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
  })
  vi.stubGlobal('window', new EventTarget())
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('store cart persistence boundary', () => {
  it('projects only sku and quantity when reading untrusted browser data', () => {
    expect(
      parseStoreCart(
        JSON.stringify([
          {
            sku: 'B01-pt',
            quantity: 2,
            email: 'adult@example.com',
            name: 'Private',
            unitAmountMinor: 1,
            address: { line1: 'Private' },
          },
        ]),
      ),
    ).toEqual([{ sku: 'B01-pt', quantity: 2 }])
  })
  it('also projects only sku and quantity when writing an unsafe internal cast', () => {
    const unsafe = [
      { sku: 'B01-pt', quantity: 2, email: 'adult@example.com', name: 'Private', price: 1 },
    ] as unknown as CartLineInput[]
    expect(writeStoreCart(unsafe)).toBe('saved')
    expect(JSON.parse(storage.get(cartKey)!)).toEqual([{ sku: 'B01-pt', quantity: 2 }])
  })
  it.each([0, -1, 21, 1.5, '2', null])('rejects invalid per-edition quantity %s', (quantity) => {
    expect(parseStoreCart(JSON.stringify([{ sku: 'B01-pt', quantity }]))).toEqual([])
  })
  it('accepts 100 copies and rejects the 101st without changing the saved cart', () => {
    const lines = Array.from({ length: 5 }, (_, i) => ({ sku: `B0${i + 1}-pt`, quantity: 20 }))
    expect(writeStoreCart(lines)).toBe('saved')
    expect(addStoreCart('B10-pt', 1)).toBe('limit')
    expect(JSON.parse(storage.get(cartKey)!)).toEqual(lines)
  })
  it('merges additions for an edition and refuses to exceed 20 copies', () => {
    expect(addStoreCart('B01-pt', 12)).toBe('saved')
    expect(addStoreCart('B01-pt', 8)).toBe('saved')
    expect(addStoreCart('B01-pt', 1)).toBe('limit')
    expect(JSON.parse(storage.get(cartKey)!)).toEqual([{ sku: 'B01-pt', quantity: 20 }])
  })
  it.each(['', 'https://other.invalid', 'B01 pt', 'B01\npt', 'x'.repeat(81)])(
    'rejects malformed sku %s',
    (sku) => {
      expect(parseStoreCart(JSON.stringify([{ sku, quantity: 1 }]))).toEqual([])
    },
  )
  it.each([null, 'not json', '{}', 'true', '[]'.repeat(11000)])(
    'recovers safely from corrupt or excessive browser data',
    (raw) => {
      expect(parseStoreCart(raw)).toEqual([])
    },
  )
  it('rejects duplicate edition rows instead of silently multiplying them', () => {
    expect(
      parseStoreCart(
        JSON.stringify([
          { sku: 'B01-pt', quantity: 1 },
          { sku: 'B01-pt', quantity: 2 },
        ]),
      ),
    ).toEqual([])
  })
  it('reports storage failure without claiming the cart was saved', () => {
    vi.mocked(localStorage.setItem).mockImplementation(() => {
      throw new Error('Storage disabled')
    })
    expect(addStoreCart('B01-pt', 1)).toBe('storage')
    expect(storage.has(cartKey)).toBe(false)
  })
  it('notifies the cart counter after a successful change and supports removal', () => {
    const changed = vi.fn()
    window.addEventListener('nerlev-store-cart-changed', changed)
    expect(addStoreCart('B01-pt', 1)).toBe('saved')
    expect(writeStoreCart([])).toBe('saved')
    expect(changed).toHaveBeenCalledTimes(2)
    expect(storage.get(cartKey)).toBe('[]')
  })
  it('uses the empty server snapshot even when browser storage already has copies', () => {
    storage.set(cartKey, JSON.stringify([{ sku: 'B01-pt', quantity: 7 }]))
    function Counter() {
      return createElement('span', null, useStoreCart().count)
    }
    expect(renderToString(createElement(Counter))).toBe('<span>0</span>')
    expect(localStorage.getItem).not.toHaveBeenCalled()
  })
})
