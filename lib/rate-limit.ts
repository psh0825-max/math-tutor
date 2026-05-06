// Simple in-memory rate limiter (per IP, sliding window)
// For production, use Redis-based solutions like @upstash/ratelimit

interface RateLimitEntry {
  timestamps: number[]
}

const store = new Map<string, RateLimitEntry>()

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of store) {
    entry.timestamps = entry.timestamps.filter(t => now - t < 120_000)
    if (entry.timestamps.length === 0) store.delete(key)
  }
}, 300_000)

export interface RateLimitResult {
  success: boolean
  remaining: number
  limit: number
}

/**
 * Check rate limit for a given key (typically IP address)
 * @param key - Unique identifier (IP address)
 * @param limit - Max requests allowed in the window (default: 30)
 * @param windowMs - Time window in milliseconds (default: 60000 = 1 min)
 */
export function rateLimit(
  key: string,
  limit: number = 30,
  windowMs: number = 60_000
): RateLimitResult {
  const now = Date.now()
  let entry = store.get(key)

  if (!entry) {
    entry = { timestamps: [] }
    store.set(key, entry)
  }

  // Remove timestamps outside the window
  entry.timestamps = entry.timestamps.filter(t => now - t < windowMs)

  if (entry.timestamps.length >= limit) {
    return { success: false, remaining: 0, limit }
  }

  entry.timestamps.push(now)
  return { success: true, remaining: limit - entry.timestamps.length, limit }
}

/**
 * Get client IP from Next.js request
 */
export function getClientIP(req: Request): string {
  const forwarded = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  const real = req.headers.get('x-real-ip') || ''
  return forwarded || real || 'unknown'
}
