import { eq } from "drizzle-orm";
import { db } from "@/db";
import { colleges } from "@/db/schema";

export async function getPendingColleges() {
  return db.select().from(colleges).where(eq(colleges.status, "pending"));
}