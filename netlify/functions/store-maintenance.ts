/** Call only this deployment. No credentials or database client are bundled here. */
export default async function handler() {
  const secret = process.env.NERLEV_MAINTENANCE_SECRET
  const deployment = process.env.DEPLOY_URL || process.env.DEPLOY_PRIME_URL || process.env.URL
  if (!secret || secret.length < 32 || !deployment) return Response.json({ disabled: true })
  const origin = new URL(deployment)
  if (origin.protocol !== 'https:' || origin.username || origin.password)
    throw new Error('Invalid deployment origin')
  const response = await fetch(new URL('/api/store/maintenance', origin), {
    method: 'POST',
    headers: { Authorization: `Bearer ${secret}` },
    redirect: 'error',
    signal: AbortSignal.timeout(25_000),
  })
  if (!response.ok) throw new Error('Store maintenance failed')
  return Response.json({ processed: true })
}
export const config = { schedule: '*/5 * * * *' }
