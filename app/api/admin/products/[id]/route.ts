import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/backend/db";
import { products } from "@/backend/db/schema";
import { isAdmin } from "@/backend/auth/admin-auth";
import { destroyCloudinaryImage } from "@/backend/services/cloudinary";

const updateSchema = z.object({
  nameEn: z.string().min(1).max(150).optional(),
  nameTe: z.string().min(1).max(150).optional(),
  category: z.string().min(1).max(100).optional(),
  unit: z.string().min(1).max(50).optional(),
  emoji: z.string().max(20).optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(100000).optional(),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().max(300).nullable().optional(),
  imageVersion: z.number().int().nullable().optional(),
  imageAltTe: z.string().max(200).optional(),
  imageAltEn: z.string().max(200).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401 },
    );
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid product update" },
      { status: 400 },
    );
  const db = getDb();
  const [existing] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!existing)
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  await db
    .update(products)
    .set({ ...parsed.data, updatedAt: new Date().toISOString() })
    .where(eq(products.id, id));
  if (
    existing.imagePublicId &&
    parsed.data.imagePublicId !== undefined &&
    parsed.data.imagePublicId !== existing.imagePublicId
  ) {
    await destroyCloudinaryImage(existing.imagePublicId).catch(() => undefined);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401 },
    );
  const { id } = await params;
  await getDb()
    .update(products)
    .set({ active: false, updatedAt: new Date().toISOString() })
    .where(eq(products.id, id));
  return NextResponse.json({ ok: true });
}
