/**
 * Simple in-memory sliding-window rate limiter.
 * For multi-instance production deployments, replace with a shared store
 * (e.g. Turso table or Redis) keyed by the same identifier.
 */
interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): RateLimitResult {
  const now = Date.now()
  // Bound memory: stale buckets and excess keys are pruned on every call.
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (now > b.resetAt) buckets.delete(k)
    if (buckets.size > 5000) buckets.clear()
  }
  const bucket = buckets.get(key)
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return {
      allowed: true,
      remaining: limit - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    }
  }
  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }
  bucket.count += 1
  return {
    allowed: true,
    remaining: limit - bucket.count,
    retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
  }
}

export async function clientKey(req: Request) {
  // NEVER trust a client-supplied X-Forwarded-For unless the deployment
  // explicitly declares a trusted proxy. Otherwise an attacker rotates the
  // header and bypasses every login/reset/checkout limit.
  if (process.env.TRUST_PROXY_HEADERS !== 'true') return 'untrusted-client'
  const forwarded = req.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
}
