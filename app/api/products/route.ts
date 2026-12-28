import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/backend/db";
import { products } from "@/backend/db/schema";
import { sampleProducts } from "@/lib/catalog";
export async function GET() {
  try {
    const rows = await getDb()
      .select()
      .from(products)
      .where(eq(products.active, true))
      .orderBy(asc(products.sortOrder));
    return NextResponse.json(rows.length ? rows : sampleProducts);
  } catch {
    return NextResponse.json(sampleProducts);
  }
}
