import { describe, expect, it } from "vitest";
import rateLimit, { clientKey } from "../src/utils/rateLimit";

describe("rateLimit", () => {
  it("allows up to the limit then blocks", () => {
    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).success).toBe(true);
    expect(rateLimit(key, 2, 60_000).success).toBe(true);
    const third = rateLimit(key, 2, 60_000);
    expect(third.success).toBe(false);
    expect(third.retryAfter).toBeGreaterThanOrEqual(1);
  });

  it("tracks keys independently", () => {
    const a = `a-${Math.random()}`;
    const b = `b-${Math.random()}`;
    rateLimit(a, 1, 60_000);
    expect(rateLimit(a, 1, 60_000).success).toBe(false);
    expect(rateLimit(b, 1, 60_000).success).toBe(true);
  });

  it("clientKey prefers x-forwarded-for", () => {
    const req = new Request("http://localhost/", {
      headers: { "x-forwarded-for": "1.2.3.4, 10.0.0.1" },
    });
    expect(clientKey(req, "scope")).toBe("scope:1.2.3.4");
  });

  it("clientKey falls back to unknown", () => {
    const req = new Request("http://localhost/");
    expect(clientKey(req, "scope")).toBe("scope:unknown");
  });
});
