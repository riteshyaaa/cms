import { describe, expect, it } from "vitest";
import isAdmin from "../src/utils/isAdmin";
import canPublish from "../src/utils/canPublish";

describe("isAdmin", () => {
  it("returns false for missing or malformed sessions", () => {
    expect(isAdmin(null)).toBe(false);
    expect(isAdmin(undefined)).toBe(false);
    expect(isAdmin({})).toBe(false);
    expect(isAdmin({ user: null })).toBe(false);
  });

  it("returns false for non-admin roles", () => {
    expect(isAdmin({ user: { role: "USER" } })).toBe(false);
    expect(isAdmin({ user: { role: "AUTHOR" } })).toBe(false);
    expect(isAdmin({ user: { role: "admin" } })).toBe(false); // strict, enum is uppercase
  });

  it("returns true for ADMIN", () => {
    expect(isAdmin({ user: { role: "ADMIN" } })).toBe(true);
  });
});

describe("canPublish", () => {
  it("allows AUTHOR and ADMIN", () => {
    expect(canPublish({ user: { role: "AUTHOR" } })).toBe(true);
    expect(canPublish({ user: { role: "ADMIN" } })).toBe(true);
  });

  it("denies USER and missing sessions", () => {
    expect(canPublish({ user: { role: "USER" } })).toBe(false);
    expect(canPublish(null)).toBe(false);
  });
});
