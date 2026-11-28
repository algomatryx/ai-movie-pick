import { Redis } from "@upstash/redis"

export const DAILY_LIMIT = 3
const WINDOW_SECONDS = 24 * 60 * 60

export interface RateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  /** Seconds until this client's window resets. */
  resetSeconds: number
}

interface Store {
  /** Adds one hit for the key; returns the new count and seconds until reset. */
  hit(key: string): Promise<{ count: number; ttl: number }>
  /** Removes one hit (used when a request fails, so it doesn't use up quota). */
  undo(key: string): Promise<void>
}

// Vercel's serverless functions don't share memory and are restarted often,
// so in production the counts must live in Redis (Upstash). In-memory is only
// a fallback for local dev or when Redis isn't configured.
function redisStore(redis: Redis): Store {
  return {
    async hit(key) {
      const count = await redis.incr(key)
      if (count === 1) await redis.expire(key, WINDOW_SECONDS)
      let ttl = await redis.ttl(key)
      if (ttl < 0) {
        // The key has no expiry (e.g. expire failed earlier); set one.
        await redis.expire(key, WINDOW_SECONDS)
        ttl = WINDOW_SECONDS
      }
      return { count, ttl }
    },
    async undo(key) {
      await redis.decr(key)
    },
  }
}

function memoryStore(): Store {
  const hits = new Map<string, { count: number; resetAt: number }>()
  return {
    async hit(key) {
      const now = Date.now()
      let entry = hits.get(key)
      if (!entry || entry.resetAt <= now) {
        entry = { count: 0, resetAt: now + WINDOW_SECONDS * 1000 }
        hits.set(key, entry)
      }
      entry.count++
      return { count: entry.count, ttl: Math.ceil((entry.resetAt - now) / 1000) }
    },
    async undo(key) {
      const entry = hits.get(key)
      if (entry && entry.count > 0) entry.count--
    },
  }
}

let store: Store | undefined

function getStore(): Store {
  if (store) return store
  // Vercel's Upstash integration sets either the UPSTASH_* or the KV_* pair.
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  if (url && token) {
    store = redisStore(new Redis({ url, token }))
  } else {
    if (process.env.VERCEL) {
      console.warn(
        "[rate-limit] No Upstash Redis configured: using in-memory counts, which are NOT reliable on Vercel."
      )
    }
    store = memoryStore()
  }
  return store
}

const keyFor = (clientId: string) => `ratelimit:recommend:${clientId}`

export async function consumeRequest(clientId: string): Promise<RateLimitResult> {
  const { count, ttl } = await getStore().hit(keyFor(clientId))
  return {
    allowed: count <= DAILY_LIMIT,
    limit: DAILY_LIMIT,
    remaining: Math.max(0, DAILY_LIMIT - count),
    resetSeconds: ttl,
  }
}

export async function refundRequest(clientId: string): Promise<void> {
  await getStore().undo(keyFor(clientId))
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(result.remaining),
    "RateLimit-Reset": String(result.resetSeconds),
  }
}

/** Client IP. On Vercel, x-forwarded-for is set by the platform. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
}
