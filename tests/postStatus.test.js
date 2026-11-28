import { describe, expect, it } from "vitest";
import { isLegalTransition } from "../src/lib/postStatus";

describe("post status state machine", () => {
  it("allows same-status no-ops", () => {
    for (const s of ["DRAFT", "PUBLISHED", "ARCHIVED", "DELETED"]) {
      expect(isLegalTransition(s, s)).toBe(true);
    }
  });

  it("DRAFT can publish, archive or delete", () => {
    expect(isLegalTransition("DRAFT", "PUBLISHED")).toBe(true);
    expect(isLegalTransition("DRAFT", "ARCHIVED")).toBe(true);
    expect(isLegalTransition("DRAFT", "DELETED")).toBe(true);
  });

  it("PUBLISHED can unpublish, archive or delete", () => {
    expect(isLegalTransition("PUBLISHED", "DRAFT")).toBe(true);
    expect(isLegalTransition("PUBLISHED", "ARCHIVED")).toBe(true);
    expect(isLegalTransition("PUBLISHED", "DELETED")).toBe(true);
  });

  it("ARCHIVED can restore to draft or live, or delete", () => {
    expect(isLegalTransition("ARCHIVED", "DRAFT")).toBe(true);
    expect(isLegalTransition("ARCHIVED", "PUBLISHED")).toBe(true);
    expect(isLegalTransition("ARCHIVED", "DELETED")).toBe(true);
  });

  it("DELETED can only be restored to DRAFT", () => {
    expect(isLegalTransition("DELETED", "DRAFT")).toBe(true);
    expect(isLegalTransition("DELETED", "PUBLISHED")).toBe(false);
    expect(isLegalTransition("DELETED", "ARCHIVED")).toBe(false);
  });
});
