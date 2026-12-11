import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
const COOKIE_NAME = "myearth_admin";
function expectedToken() {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) throw new Error("ADMIN_PASSWORD is not configured.");
  return createHmac("sha256", secret).update("myearth-admin-session-v1").digest("hex");
}
export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value ?? "";
  const expected = expectedToken();
  if (value.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}
export { COOKIE_NAME, expectedToken };