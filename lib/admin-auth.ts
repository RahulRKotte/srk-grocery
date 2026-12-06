import "server-only";
import { env } from "cloudflare:workers";
import { cookies } from "next/headers";

const COOKIE_NAME = "srk_admin_session";
const encoder = new TextEncoder();

function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function equal(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

async function passwordHash(password: string) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(password)));
}

async function signature(expires: string) {
  if (!env.ADMIN_SESSION_SECRET) return "";
  const key = await crypto.subtle.importKey("raw", encoder.encode(env.ADMIN_SESSION_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(expires)));
}

export async function credentialsAreValid(username: string, password: string) {
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH) return false;
  return equal(username, env.ADMIN_USERNAME) && equal(await passwordHash(password), env.ADMIN_PASSWORD_HASH);
}

export async function createAdminSession() {
  const expires = String(Date.now() + 8 * 60 * 60 * 1000);
  const token = `${expires}.${await signature(expires)}`;
  (await cookies()).set(COOKIE_NAME, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 });
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [expires, suppliedSignature, extra] = token.split(".");
  if (extra || !expires || !suppliedSignature || Number(expires) <= Date.now()) return false;
  return equal(suppliedSignature, await signature(expires));
}

export async function clearAdminSession() {
  (await cookies()).set(COOKIE_NAME, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
}
