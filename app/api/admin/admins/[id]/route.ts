import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPasswordRecord, isAdmin } from "@/backend/auth/admin-auth";
import { getDb } from "@/backend/db";
import { admins } from "@/backend/db/schema";

const updateSchema = z.object({ username: z.string().trim().min(3).max(100).optional(), password: z.string().min(12).max(200).optional(), active: z.boolean().optional() }).refine((value) => Object.keys(value).length > 0);

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid administrator update." }, { status: 400 });
  const { id } = await params;
  const db = getDb();
  const rows = await db.select().from(admins);
  const existing = rows.find((admin) => admin.id === id);
  if (!existing) return NextResponse.json({ error: "Administrator not found." }, { status: 404 });
  if (parsed.data.username && rows.some((admin) => admin.id !== id && admin.username === parsed.data.username)) return NextResponse.json({ error: "That username already exists." }, { status: 409 });
  if (parsed.data.active === false && existing.active && rows.filter((admin) => admin.active).length <= 1) return NextResponse.json({ error: "The last active administrator cannot be disabled." }, { status: 400 });
  const update = { ...(parsed.data.username ? { username: parsed.data.username } : {}), ...(parsed.data.password ? await createPasswordRecord(parsed.data.password) : {}), ...(parsed.data.active === undefined ? {} : { active: parsed.data.active }), updatedAt: new Date().toISOString() };
  await db.update(admins).set(update).where(eq(admins.id, id));
  return NextResponse.json({ ok: true });
}
