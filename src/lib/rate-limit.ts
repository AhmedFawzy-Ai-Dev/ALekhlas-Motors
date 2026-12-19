/**
 * In-memory fixed-window rate limiter. Dependency-free and process-local — good
 * enough for a single-instance deployment and for blunting abuse of unauthenticated
 * endpoints. (Behind multiple instances it limits per-instance; swap for a shared
 * store like Redis if the app is ever scaled horizontally.)
 */

import type { NextRequest } from "next/server";

type Bucket = { count: number; resetAt: number };
const stores = new Map<string, Map<string, Bucket>>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  /** Milliseconds until the window resets (0 when allowed with headroom). */
  retryAfterMs: number;
}

export function rateLimit(opts: {
  namespace: string;
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
}): RateLimitResult {
  const now = opts.now ?? Date.now();
  let ns = stores.get(opts.namespace);
  if (!ns) {
    ns = new Map();
    stores.set(opts.namespace, ns);
  }

  // Opportunistic cleanup so the map can't grow without bound.
  if (ns.size > 10_000) {
    for (const [k, b] of ns) if (b.resetAt <= now) ns.delete(k);
  }

  const bucket = ns.get(opts.key);
  if (!bucket || bucket.resetAt <= now) {
    ns.set(opts.key, { count: 1, resetAt: now + opts.windowMs });
    return { ok: true, remaining: opts.limit - 1, retryAfterMs: 0 };
  }

  if (bucket.count >= opts.limit) {
    return { ok: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { ok: true, remaining: opts.limit - bucket.count, retryAfterMs: 0 };
}

/** Best-effort client IP from proxy headers (never trusted for auth). */
export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}
