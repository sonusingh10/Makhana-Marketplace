import { createHash } from 'node:crypto';
import { db } from '@/lib/db';

/** Atomic fixed-window limiter stored in PostgreSQL so limits apply across app instances. */
export async function consumeRateLimit(bucket: string, maximum: number, windowMs: number) {
  const keyHash = createHash('sha256').update(bucket).digest('hex');
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  const rows = await db.$queryRaw<Array<{ count: number; reset_at: Date }>>`
    INSERT INTO rate_limit_buckets (key_hash, count, reset_at, updated_at)
    VALUES (${keyHash}, 1, ${resetAt}, ${now})
    ON CONFLICT (key_hash) DO UPDATE SET
      count = CASE WHEN rate_limit_buckets.reset_at <= ${now} THEN 1 ELSE rate_limit_buckets.count + 1 END,
      reset_at = CASE WHEN rate_limit_buckets.reset_at <= ${now} THEN ${resetAt} ELSE rate_limit_buckets.reset_at END,
      updated_at = ${now}
    RETURNING count, reset_at
  `;
  const result = rows[0];
  return { allowed: result.count <= maximum, retryAfterSeconds: Math.max(1, Math.ceil((result.reset_at.getTime() - now.getTime()) / 1000)) };
}

export function requestAddress(request: Request) {
  // Deployment must configure trusted proxy forwarding before relying on this header.
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'unknown';
}
