import { getDb } from "@/db/db";
import { contests } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const data = await db
    .select()
    .from(contests)
    .where(eq(contests.platform, "leetcode"));

  return NextResponse.json(data);
}