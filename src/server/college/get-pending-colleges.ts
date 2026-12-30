import { eq } from "drizzle-orm";
import { db } from "@/db";
import { colleges } from "@/db/schema";
import { requirePlatformAdmin } from "@/server/admin/require-platform-admin";

export async function getPendingColleges() {
  await requirePlatformAdmin();

  return db.select().from(colleges).where(eq(colleges.status, "pending"));
}