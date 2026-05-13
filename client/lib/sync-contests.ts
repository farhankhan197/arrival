import { getAtCoderContests } from "@/lib/atcoder";
import { getCodeforcesContests } from "@/lib/codeforces";
import { getLeetCodeContests } from "@/lib/leetcode";
import { NormalizeData, type Contest } from "@/lib/normalize-data";
import { getDb } from "@/db/db";
import { contests } from "@/db/schema";

function getDuration(startTime: Date, endTime: Date) {
  return new Date(endTime.getTime() - startTime.getTime());
}

export async function syncContestsToDb() {
  const [leetcodeContests, atCoderContests, codeforcesContests] = await Promise.all([
    getLeetCodeContests(),
    getAtCoderContests(),
    getCodeforcesContests(),
  ]);

  const normalizedContests: Contest[] = [
    ...NormalizeData("leetcode", leetcodeContests),
    ...NormalizeData("atcoder", atCoderContests),
    ...NormalizeData("codeforces", codeforcesContests),
  ].filter(
    (contest) =>
      Number.isFinite(contest.startTime.getTime()) && Number.isFinite(contest.endTime.getTime()),
  );

  const db = getDb();

  await Promise.all(
    normalizedContests.map((contest) =>
      db
        .insert(contests)
        .values({
          name: contest.name,
          platform: contest.platform,
          url: contest.url,
          startTime: contest.startTime,
          endTime: contest.endTime,
          duration: getDuration(contest.startTime, contest.endTime),
        })
        .onConflictDoUpdate({
          target: contests.name,
          set: {
            platform: contest.platform,
            url: contest.url,
            startTime: contest.startTime,
            endTime: contest.endTime,
            duration: getDuration(contest.startTime, contest.endTime),
          },
        }),
    ),
  );

  return {
    fetched: {
      leetcode: leetcodeContests.length,
      atcoder: atCoderContests.length,
      codeforces: codeforcesContests.length,
    },
    synced: normalizedContests.length,
  };
}
