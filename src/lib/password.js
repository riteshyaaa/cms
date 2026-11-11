import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";

const scrypt = (password, salt) =>
  new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });

export const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt);
  return `scrypt:${salt}:${derived.toString("hex")}`;
};

export const verifyPassword = async (password, stored) => {
  const parts = String(stored || "").split(":");
  if (parts.length !== 3) return false;
  const [scheme, salt, key] = parts;
  if (scheme !== "scrypt" || !salt || !key) return false;
  const derived = await scrypt(password, salt);
  const expected = Buffer.from(key, "hex");
  return derived.length === expected.length && timingSafeEqual(derived, expected);
};
