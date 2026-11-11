import { describe, expect, it } from "vitest";
import { generateSlug } from "../src/lib/slug";

describe("generateSlug", () => {
  it("lowercases and hyphenates", () => {
    expect(generateSlug("Hello World")).toBe("hello-world");
  });

  it("strips special characters", () => {
    expect(generateSlug("Next.js 16: What's New?")).toBe("nextjs-16-whats-new");
  });

  it("removes accents", () => {
    expect(generateSlug("Crème brûlée à la mode")).toBe("creme-brulee-a-la-mode");
  });

  it("collapses whitespace and dashes", () => {
    expect(generateSlug("too   many--dashes  - here")).toBe("too-many-dashes-here");
  });

  it("handles empty input", () => {
    expect(generateSlug("")).toBe("");
    expect(generateSlug()).toBe("");
  });

  it("strips leading/trailing dashes", () => {
    expect(generateSlug("--hello--")).toBe("hello");
  });
});
