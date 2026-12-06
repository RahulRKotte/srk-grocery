import "server-only";
import { env } from "cloudflare:workers";
import { getChatGPTUser, requireChatGPTUser } from "./chatgpt-auth";

export async function isStoreOwner() {
  const user = await getChatGPTUser();
  return Boolean(user && env.ADMIN_USER_ID && user.userId === env.ADMIN_USER_ID);
}

export async function requireStoreOwner(returnTo: string) {
  const user = await requireChatGPTUser(returnTo);
  return env.ADMIN_USER_ID && user.userId === env.ADMIN_USER_ID ? user : null;
}
