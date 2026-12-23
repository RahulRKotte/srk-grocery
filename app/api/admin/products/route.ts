import { asc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/backend/db";
import { products } from "@/backend/db/schema";
import { isAdmin } from "@/backend/auth/admin-auth";

const productSchema = z.object({
  id: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  nameEn: z.string().min(1).max(150),
  nameTe: z.string().min(1).max(150),
  category: z.string().min(1).max(100),
  unit: z.string().min(1).max(50),
  emoji: z.string().max(20).default("🛒"),
  sortOrder: z.number().int().min(0).max(100000).default(0),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().max(300).nullable().optional(),
  imageVersion: z.number().int().nullable().optional(),
  imageAltTe: z.string().max(200).default(""),
  imageAltEn: z.string().max(200).default(""),
});

export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401 },
    );
  const rows = await getDb()
    .select()
    .from(products)
    .orderBy(asc(products.sortOrder), asc(products.nameEn));
  return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401 },
    );
  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid product", details: parsed.error.flatten() },
      { status: 400 },
    );
  const now = new Date().toISOString();
  await getDb()
    .insert(products)
    .values({ ...parsed.data, active: true, createdAt: now, updatedAt: now });
  return NextResponse.json({ ok: true }, { status: 201 });
}
