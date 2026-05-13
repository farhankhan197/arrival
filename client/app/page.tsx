"use client";

import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/utils";
import { cn } from "@/utils/cn";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type Contest = {
  platform: "codeforces" | "atcoder" | "leetcode";
  name: string;
  url: string;
  startTime: string;
  endTime: string;
};

export default function Page() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState<string>("all");
  const { data: session } = authClient.useSession();

  const fetchContests = useCallback(
    async ({ showLoading = true }: { showLoading?: boolean } = {}) => {
      try {
        if (showLoading) setLoading(true);
        setError("");
        const res = await fetch(`/api/get-contests?platform=${platform}`);
        const data = await res.json();
        console.log("all contests combined : ", data);
        if (!res.ok) {
          throw new Error(data?.details || data?.error || "Failed to load contests");
        }
        setContests(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setContests([]);
        setError(err instanceof Error ? err.message : "Failed to load contests");
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [platform],
  );

  useEffect(() => {
    fetchContests();
  }, [fetchContests]);

  async function syncContests() {
    try {
      setSyncing(true);
      setSyncMessage("");
      setError("");

      const res = await fetch("/api/sync-contests", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to sync contests");
      }

      setSyncMessage(`Synced ${data.synced ?? 0} contests`);
      await fetchContests({ showLoading: false });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to sync contests");
    } finally {
      setSyncing(false);
    }
  }

  function formatCountdown(date: string): string {
    const diff = new Date(date).getTime() - Date.now();
    if (diff <= 0) return "Live / Started";

    const sec = Math.floor(diff / 1000);
    const min = Math.floor(sec / 60);
    const hr = Math.floor(min / 60);
    const day = Math.floor(hr / 24);

    if (day >= 1) return `${day}d ${hr % 24}h ${min % 60}m ${sec % 60}s`;
    if (hr >= 1) return `${hr}h ${min % 60}m ${sec % 60}s`;
    if (min >= 1) return `${min}m ${sec % 60}s`;
    return `${sec}s`;
  }

  function countdownColor(date: string): string {
    const diff = new Date(date).getTime() - Date.now();
    if (diff <= 0) return "text-red-400 font-semibold";
    if (diff < 6 * 60 * 60 * 1000) return "text-red-400 font-semibold"; // < 1 day
    if (diff < 24 * 60 * 60 * 1000) return "text-orange-400 font-medium"; // < 1 day
    if (diff < 3 * 24 * 60 * 60 * 1000) return "text-yellow-400 font-medium"; // < 3 days
    return "text-white font-medium"; // > 3 days
  }

  // Live timer rerender
  const [, rerender] = useState(0);
  useEffect(() => {
    const id = setInterval(() => rerender((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  function toGoogleDate(date: string): string {
    return new Date(date)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z$/, "Z");
  }

  function getCalendarLink(c: Contest): string {
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      c.name
    )}&dates=${toGoogleDate(c.startTime)}/${toGoogleDate(
      c.endTime
    )}&location=${encodeURIComponent(c.url)}`;
  }

  if (loading)
    return (
      <div className="p-6 text-white max-w-4xl mx-auto">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold mb-6">Upcoming Contests</h1>
          <div className="size-10 rounded-xl bg-zinc-600 animate-pulse " />
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <input
            placeholder="Search contests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-sm w-full"
          />

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-sm"
          >
            <option value="All">All Platforms</option>
            <option value="codeforces">Codeforces</option>
            <option value="atcoder">AtCoder</option>
            <option value="leetcode">LeetCode</option>
          </select>
        </div>
        <div className="flex gap-3 flex-col">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-zinc-600 animate-pulse h-50 rounded-lg w-full"
            ></div>
          ))}
        </div>
      </div>
    );

  return (
    <div className="p-6 text-white max-w-4xl mx-auto">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold mb-6">Upcoming Contests</h1>
        <Popover>
          <PopoverTrigger>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className=" rounded-xl border-2 border-zinc-800 cursor-pointer"
            >
              {session?.user ? (
                <Image
                  src={session?.user.image || ""}
                  alt={session?.user.id || "avatar"}
                  height={100}
                  width={100}
                  className="rounded-full size-10"
                />
              ) : (
                <Link href={"/auth/login"} className="">
                  Login
                </Link>
              )}
            </motion.div>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="bg-zinc-700 flex flex-col gap-2 p-1"
          >
            <Link
              href={`/profile/${session?.user.id}`}
              className="text-lg tracking-tight hover:bg-zinc-600 cursor-pointer p-1 pl-3 rounded-md text-zinc-300"
            >
              Profile
            </Link>
            <span
              onClick={async () => authClient.signOut()}
              className="text-lg tracking-tight hover:bg-zinc-600 cursor-pointer p-1 pl-3 rounded-md text-zinc-300"
            >
              Logout
            </span>
          </PopoverContent>
        </Popover>
      </div>

      <div className="mt-4 flex flex-col md:flex-row gap-3 mb-3">
        <input
          placeholder="Search contests..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-sm w-full"
        />

        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-sm"
        >
          <option value="all">All Platforms</option>
          <option value="codeforces">Codeforces</option>
          <option value="atcoder">AtCoder</option>
          <option value="leetcode">LeetCode</option>
        </select>

        <button
          type="button"
          onClick={syncContests}
          disabled={syncing}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed rounded text-sm font-medium transition-colors"
        >
          {syncing ? "Syncing..." : "Sync contests"}
        </button>
      </div>

      {syncMessage && (
        <p className="mb-6 text-sm text-green-300">{syncMessage}</p>
      )}

      <div className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-950/30 p-4 text-sm text-red-200">
            {error}
          </div>
        )}
        {contests
          .filter((c) => c.name?.toLowerCase().includes(search.toLowerCase()))
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
          .map((c, i) => (
              <motion.div
                whileHover={{ scale: 1.01, borderRadius: 0 }}
                key={i}
                className="p-5 rounded-lg bg-zinc-800 border border-zinc-700 shadow"
              >
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold">{c.name}</h2>
                  <span className="text-xs px-2 py-1 rounded bg-zinc-700 text-zinc-300 capitalize">
                    {c.platform}
                  </span>
                </div>

                <p className="text-sm text-zinc-300 mt-2">
                  Starts: {formatDate(c.startTime).toLocaleUpperCase()}
                </p>

                <p className={`mt-1 text-sm text-zinc-500`}>
                  Time Remaining :
                  <span className={cn("ml-1 ", countdownColor(c.startTime))}>
                    {formatCountdown(c.startTime)}
                  </span>
                </p>

                <div className="flex justify-end gap-4 mt-4 text-sm">
                  <Link
                    href={c.url}
                    target="_blank"
                    className="text-blue-400 hover:underline"
                  >
                    Open
                  </Link>
                  <Link
                    href={getCalendarLink(c)}
                    target="_blank"
                    className="text-green-400 hover:underline"
                  >
                    Add to Calendar
                  </Link>
                </div>
              </motion.div>
            ))}
      </div>
    </div>
  );
}
