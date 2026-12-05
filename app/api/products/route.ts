import{NextResponse}from"next/server";import{asc}from"drizzle-orm";import{getDb}from"@/db";import{products}from"@/db/schema";import{sampleProducts}from"@/lib/catalog";
export async function GET(){try{const rows=await getDb().select().from(products).orderBy(asc(products.sortOrder));return NextResponse.json(rows.length?rows:sampleProducts)}catch{return NextResponse.json(sampleProducts)}}
