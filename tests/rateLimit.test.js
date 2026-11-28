import { describe, expect, it } from "vitest";
import rateLimit, { clientKey } from "../src/utils/rateLimit";

describe("rateLimit (in-memory fallback)", () => {
  it("allows up to the limit then blocks", async () => {
    const key = `test-${Math.random()}`;
    expect((await rateLimit(key, 2, 60_000)).success).toBe(true);
    expect((await rateLimit(key, 2, 60_000)).success).toBe(true);
    const third = await rateLimit(key, 2, 60_000);
    expect(third.success).toBe(false);
    expect(third.retryAfter).toBeGreaterThanOrEqual(1);
  });

  it("tracks keys independently", async () => {
    const a = `a-${Math.random()}`;
    const b = `b-${Math.random()}`;
    await rateLimit(a, 1, 60_000);
    expect((await rateLimit(a, 1, 60_000)).success).toBe(false);
    expect((await rateLimit(b, 1, 60_000)).success).toBe(true);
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
