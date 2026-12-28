import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/backend/db";
import { orderItems, orders, products } from "@/backend/db/schema";
import { sampleProducts } from "@/lib/catalog";
import { isAdmin } from "@/backend/auth/admin-auth";
const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+ -]{8,16}$/),
  village: z.string().trim().max(120).default(""),
  notes: z.string().trim().max(500).default(""),
  items: z
    .array(
      z.object({
        productId: z.string().max(80),
        quantity: z.number().positive().max(9999),
      }),
    )
    .min(1)
    .max(100),
});
export async function POST(request: NextRequest) {
  const parsed = orderSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: "దయచేసి ఆర్డర్ వివరాలను సరిచూడండి." },
      { status: 400 },
    );
  const db = getDb(),
    catalogRows = await db.select().from(products),
    catalog = catalogRows.length ? catalogRows : sampleProducts,
    byId = new Map(catalog.filter((p) => p.active).map((p) => [p.id, p]));
  if (parsed.data.items.some((i) => !byId.has(i.productId)))
    return NextResponse.json(
      { error: "ఒకటి లేదా అంతకంటే ఎక్కువ వస్తువులు అందుబాటులో లేవు." },
      { status: 400 },
    );
  const now = new Date(),
    id = `SRK-${now.toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  await db
    .insert(orders)
    .values({
      id,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      village: parsed.data.village,
      mode: "wholesale",
      notes: parsed.data.notes,
      status: "new",
      createdAt: now.toISOString(),
    });
  await db.insert(orderItems).values(
    parsed.data.items.map((item) => {
      const p = byId.get(item.productId)!;
      return {
        orderId: id,
        productId: p.id,
        nameEn: p.nameEn,
        nameTe: p.nameTe,
        quantity: item.quantity,
        unit: p.unit,
        price: null,
      };
    }),
  );
  return NextResponse.json({ id }, { status: 201 });
}
export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  const db = getDb(),
    rows = await db.select().from(orders).orderBy(desc(orders.createdAt)),
    result = await Promise.all(
      rows.map(async (order) => ({
        ...order,
        items: await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id)),
      })),
    );
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
