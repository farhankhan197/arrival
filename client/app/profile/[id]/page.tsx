import { getDb } from "@/db/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();

  const users = await db.select().from(user).where(eq(user.id, id));
  const userData = users[0];

  if (!userData) {
    return (
      <div className=" flex h-screen w-full items-center justify-center">
        <h1 className="text-5xl text-white">CHAL NIKAL</h1>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl text-white">{userData?.name}</h1>
      <h1 className="text-xl text-white">{userData?.email}</h1>
    </div>
  );
}