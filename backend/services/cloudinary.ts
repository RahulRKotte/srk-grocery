import "server-only";
import { env } from "cloudflare:workers";

const encoder = new TextEncoder();

function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function sha1(value: string) {
  return hex(await crypto.subtle.digest("SHA-1", encoder.encode(value)));
}

export function cloudinaryConfig() {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  )
    return null;
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  };
}

export async function signCloudinary(
  parameters: Record<string, string | number>,
) {
  const config = cloudinaryConfig();
  if (!config) throw new Error("Cloudinary is not configured");
  const canonical = Object.entries(parameters)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return sha1(`${canonical}${config.apiSecret}`);
}

export async function destroyCloudinaryImage(publicId: string) {
  const config = cloudinaryConfig();
  if (!config || !publicId) return;
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = await signCloudinary({ public_id: publicId, timestamp });
  const body = new FormData();
  body.set("public_id", publicId);
  body.set("timestamp", String(timestamp));
  body.set("api_key", config.apiKey);
  body.set("signature", signature);
  await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`,
    { method: "POST", body },
  );
}
