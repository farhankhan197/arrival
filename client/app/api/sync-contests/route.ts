import { NextRequest, NextResponse } from "next/server";
import { syncContestsToDb } from "@/lib/sync-contests";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(_request: NextRequest) {
  try {
    const result = await syncContestsToDb();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Contest sync failed:", error);
    return NextResponse.json({ error: "Contest sync failed" }, { status: 500 });
  }
}
