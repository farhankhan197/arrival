import { NextRequest, NextResponse } from "next/server";
import { syncContestsToDb } from "@/lib/sync-contests";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

function isAuthorized(request: NextRequest) {
  const secret = process.env.SYNC_CONTESTS_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";

  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  const headerToken = request.headers.get("x-sync-secret");

  return bearerToken === secret || headerToken === secret;
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncContestsToDb();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Contest sync failed:", error);
    return NextResponse.json({ error: "Contest sync failed" }, { status: 500 });
  }
}
