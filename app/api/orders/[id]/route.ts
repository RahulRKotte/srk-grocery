import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/backend/db";
import { orderItems, orders } from "@/backend/db/schema";
import { isAdmin } from "@/backend/auth/admin-auth";
const schema = z.object({
  status: z
    .enum(["new", "confirmed", "packed", "completed", "cancelled"])
    .optional(),
  prices: z
    .array(
      z.object({
        id: z.number().int(),
        price: z.number().nonnegative().max(1000000).nullable(),
      }),
    )
    .max(100)
    .optional(),
});
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  const { id } = await params,
    parsed = schema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  const db = getDb();
  if (parsed.data.status)
    await db
      .update(orders)
      .set({ status: parsed.data.status })
      .where(eq(orders.id, id));
  for (const row of parsed.data.prices || [])
    await db
      .update(orderItems)
      .set({ price: row.price })
      .where(and(eq(orderItems.id, row.id), eq(orderItems.orderId, id)));
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
