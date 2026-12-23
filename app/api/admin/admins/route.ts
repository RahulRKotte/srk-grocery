import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPasswordRecord, isAdmin } from "@/backend/auth/admin-auth";
import { getDb } from "@/backend/db";
import { admins } from "@/backend/db/schema";

const createSchema = z.object({
  username: z.string().trim().min(3).max(100),
  password: z.string().min(12).max(200),
});

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  const rows = await getDb().select({ id: admins.id, username: admins.username, active: admins.active, createdAt: admins.createdAt, updatedAt: admins.updatedAt }).from(admins).orderBy(asc(admins.username));
  return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Username needs 3 characters and password needs 12 characters." }, { status: 400 });
  const db = getDb();
  const [duplicate] = await db.select({ id: admins.id }).from(admins).where(eq(admins.username, parsed.data.username)).limit(1);
  if (duplicate) return NextResponse.json({ error: "That username already exists." }, { status: 409 });
  const now = new Date().toISOString();
  await db.insert(admins).values({ id: crypto.randomUUID(), username: parsed.data.username, ...(await createPasswordRecord(parsed.data.password)), active: true, createdAt: now, updatedAt: now });
  return NextResponse.json({ ok: true }, { status: 201 });
}
