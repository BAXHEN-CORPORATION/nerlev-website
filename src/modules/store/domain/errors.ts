import type { StoreErrorCode } from './types'

export class StoreError extends Error {
  constructor(
    public readonly code: StoreErrorCode,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(code)
    this.name = 'StoreError'
  }
}
