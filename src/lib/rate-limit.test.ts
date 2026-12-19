import { describe, it, expect } from "vitest";
import { rateLimit } from "./rate-limit";

describe("rateLimit", () => {
  it("allows requests up to the limit, then blocks", () => {
    const ns = `t-${Math.random()}`;
    const opts = { namespace: ns, key: "1.2.3.4", limit: 3, windowMs: 1000, now: 0 };
    expect(rateLimit(opts).ok).toBe(true); // 1
    expect(rateLimit(opts).ok).toBe(true); // 2
    expect(rateLimit(opts).ok).toBe(true); // 3
    const blocked = rateLimit(opts); // 4
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("resets after the window elapses", () => {
    const ns = `t-${Math.random()}`;
    const base = { namespace: ns, key: "9.9.9.9", limit: 1, windowMs: 1000 };
    expect(rateLimit({ ...base, now: 0 }).ok).toBe(true);
    expect(rateLimit({ ...base, now: 500 }).ok).toBe(false);
    expect(rateLimit({ ...base, now: 1001 }).ok).toBe(true);
  });

  it("tracks keys independently", () => {
    const ns = `t-${Math.random()}`;
    const base = { namespace: ns, limit: 1, windowMs: 1000, now: 0 };
    expect(rateLimit({ ...base, key: "a" }).ok).toBe(true);
    expect(rateLimit({ ...base, key: "b" }).ok).toBe(true);
    expect(rateLimit({ ...base, key: "a" }).ok).toBe(false);
  });
});
