import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminSession,
  credentialsAreValid,
} from "@/backend/auth/admin-auth";

const schema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
});
export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json());
  if (
    !parsed.success ||
    !(await credentialsAreValid(parsed.data.username, parsed.data.password))
  )
    return NextResponse.json(
      { error: "వినియోగదారు పేరు లేదా పాస్‌వర్డ్ తప్పు." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  await createAdminSession(parsed.data.username);
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
