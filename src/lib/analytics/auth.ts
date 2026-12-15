import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/** Password for /admin comes from the ADMIN_PASSWORD environment variable (Vercel → Settings → Environment Variables). */
export const COOKIE = "bv_admin";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const adminPassword = () => process.env.ADMIN_PASSWORD || null;

export function tokenFor(password: string) {
  return createHmac("sha256", password).update("boulevard-admin-v1").digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAdmin(): Promise<boolean> {
  const pw = adminPassword();
  if (!pw) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return !!value && safeEqual(value, tokenFor(pw));
}
