import { getDb } from "@/db/db";
import { contests as dbContests } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq, gt } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const platforms = ["leetcode", "atcoder", "codeforces"] as const;

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const params = request.nextUrl.searchParams;
    const platform = params.get("platform")?.toLowerCase() || "all";
    const now = new Date();

    if (platform === "all") {
      const contests = await db
        .select()
        .from(dbContests)
        .where(gt(dbContests.endTime, now))
        .orderBy(asc(dbContests.startTime));
      return NextResponse.json(contests);
    }

    if (platforms.includes(platform as (typeof platforms)[number])) {
      const contests = await db
        .select()
        .from(dbContests)
        .where(and(eq(dbContests.platform, platform), gt(dbContests.endTime, now)))
        .orderBy(asc(dbContests.startTime));
      return NextResponse.json(contests);
    }

    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  } catch (error) {
    console.error("Failed to fetch contests:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch contests",
        details: error instanceof Error ? error.message : undefined,
      },
      { status: 500 },
    );
  }
}
