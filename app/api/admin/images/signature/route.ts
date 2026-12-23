import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/backend/auth/admin-auth";
import {
  cloudinaryConfig,
  signCloudinary,
} from "@/backend/services/cloudinary";
import { categoryFolderSlug } from "@/lib/category-folder";

const schema = z.object({ category: z.string().min(1).max(100) });
export async function POST(request: NextRequest) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Admin login required" },
      { status: 401 },
    );
  const parsed = schema.safeParse(await request.json());
  const config = cloudinaryConfig();
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  if (!config)
    return NextResponse.json(
      { error: "Cloudinary is not configured yet" },
      { status: 503 },
    );
  const slug = categoryFolderSlug(parsed.data.category);
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `srk/products/${slug}`;
  const signature = await signCloudinary({ folder, timestamp });
  return NextResponse.json({
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    folder,
    timestamp,
    signature,
  });
}
