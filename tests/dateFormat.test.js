import { describe, expect, it } from "vitest";
import dateFormat from "../src/utils/dateFormat";

describe("dateFormat", () => {
  it("formats a valid ISO date", () => {
    const out = dateFormat("2024-06-15T00:00:00.000Z");
    expect(out).not.toBe("Invalid Date");
    expect(out).toContain("2024");
    expect(out).toMatch(/15/);
  });

  it("returns 'Invalid Date' for garbage", () => {
    expect(dateFormat("not a date")).toBe("Invalid Date");
    expect(dateFormat(undefined)).toBe("Invalid Date");
  });
});
