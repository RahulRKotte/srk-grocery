import "server-only";
import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/backend/db";
import { admins } from "@/backend/db/schema";

const COOKIE_NAME = "srk_admin_session";
const encoder = new TextEncoder();

function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function equal(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++)
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

async function passwordHash(password: string) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(password)));
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number) {
  const saltBuffer = new Uint8Array(salt).buffer;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: saltBuffer, iterations },
      key,
      256,
    ),
  );
}

export async function createPasswordRecord(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  // Cloudflare Workers Web Crypto supports at most 100,000 PBKDF2 rounds.
  const iterations = 100000;
  return {
    passwordHash: await pbkdf2(password, salt, iterations),
    passwordSalt: bytesToBase64(salt),
    hashIterations: iterations,
  };
}

async function signature(payload: string) {
  if (!env.ADMIN_SESSION_SECRET) return "";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(env.ADMIN_SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
}

function encodeUsername(username: string) {
  return bytesToBase64(encoder.encode(username))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeUsername(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return new TextDecoder().decode(base64ToBytes(padded));
}

export async function credentialsAreValid(username: string, password: string) {
  try {
    const [admin] = await getDb()
      .select()
      .from(admins)
      .where(eq(admins.username, username))
      .limit(1);
    if (admin?.active) {
      const suppliedHash = await pbkdf2(
        password,
        base64ToBytes(admin.passwordSalt),
        admin.hashIterations,
      );
      return equal(suppliedHash, admin.passwordHash);
    }
  } catch {
    // Environment credentials remain available while the admins table is being bootstrapped.
  }
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH) return false;
  return (
    equal(username, env.ADMIN_USERNAME) &&
    equal(await passwordHash(password), env.ADMIN_PASSWORD_HASH)
  );
}

export async function createAdminSession(username: string) {
  const expires = String(Date.now() + 8 * 60 * 60 * 1000);
  const subject = encodeUsername(username);
  const payload = `${subject}.${expires}`;
  const token = `${payload}.${await signature(payload)}`;
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [subject, expires, suppliedSignature, extra] = token.split(".");
  if (
    extra ||
    !subject ||
    !expires ||
    !suppliedSignature ||
    Number(expires) <= Date.now()
  )
    return false;
  const payload = `${subject}.${expires}`;
  if (!equal(suppliedSignature, await signature(payload))) return false;
  let username: string;
  try {
    username = decodeUsername(subject);
  } catch {
    return false;
  }
  try {
    const [admin] = await getDb()
      .select({ active: admins.active })
      .from(admins)
      .where(eq(admins.username, username))
      .limit(1);
    if (admin) return admin.active;
  } catch {
    // Allow the environment owner account while D1 is unavailable.
  }
  return Boolean(env.ADMIN_USERNAME && equal(username, env.ADMIN_USERNAME));
}

export async function clearAdminSession() {
  (await cookies()).set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
