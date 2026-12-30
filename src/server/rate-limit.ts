import { createHash } from "crypto";
import { isIP } from "net";
import { headers } from "next/headers";
import { sql } from "drizzle-orm";

import { db } from "@/db";

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 600;

function hashKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export async function getClientIp() {
  const requestHeaders = await headers();
  const vercelForwardedFor = requestHeaders
    .get("x-vercel-forwarded-for")
    ?.trim();

  if (!vercelForwardedFor || !isIP(vercelForwardedFor)) {
    return "unknown";
  }

  return vercelForwardedFor;
}

export async function consumeAttempt(key: string) {
  const hashedKey = hashKey(key);

  const rows = await db.execute<{ count: number }>(sql`
    INSERT INTO rate_limit_attempts (key, count, window_start)
    VALUES (${hashedKey}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE
        WHEN rate_limit_attempts.window_start <= now() - make_interval(secs => ${WINDOW_SECONDS}) THEN 1
        WHEN rate_limit_attempts.count >= ${MAX_ATTEMPTS + 1} THEN rate_limit_attempts.count
        ELSE rate_limit_attempts.count + 1
      END,
      window_start = CASE
        WHEN rate_limit_attempts.window_start <= now() - make_interval(secs => ${WINDOW_SECONDS}) THEN now()
        ELSE rate_limit_attempts.window_start
      END
    RETURNING count
  `);

  return Number(rows.rows[0].count) <= MAX_ATTEMPTS;
}

export async function clearAttempts(key: string) {
  const hashedKey = hashKey(key);

  await db.execute(sql`
    DELETE FROM rate_limit_attempts
    WHERE key = ${hashedKey}
  `);
}
