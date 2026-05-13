import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type DbType = ReturnType<typeof drizzle<typeof schema>>;

let dbInstance: DbType | null = null;
let pool: Pool | null = null;

export function getDb(): DbType {
  if (!dbInstance) {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error("Missing DATABASE_URL");
    }

    pool = new Pool({
      connectionString,
      max: 1,
    });

    dbInstance = drizzle(pool, { schema });
  }
  return dbInstance;
}

export const db = {
  get connection() {
    return getDb();
  },
};
