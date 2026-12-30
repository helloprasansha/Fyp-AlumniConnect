import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { users, verificationRequests } from "@/db/schema";
import { requireCollegeAdmin } from "@/server/college/require-college-admin";

export async function getPendingAlumniRequests() {
  const { collegeId } = await requireCollegeAdmin();

  return db
    .select({
      id: verificationRequests.id,
      createdAt: verificationRequests.createdAt,
      name: users.name,
      email: users.email,
      emailVerified: users.emailVerified,
    })
    .from(verificationRequests)
    .innerJoin(users, eq(verificationRequests.userId, users.id))
    .where(
      and(
        eq(verificationRequests.collegeId, collegeId),
        eq(verificationRequests.status, "pending")
      )
    )
    .orderBy(desc(verificationRequests.createdAt));
}
