import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function requireCollegeAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [user] = await db
    .select({
      role: users.role,
      accountStatus: users.accountStatus,
      emailVerified: users.emailVerified,
      collegeId: users.collegeId,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (
    !user ||
    user.role !== "college_admin" ||
    user.accountStatus !== "active" ||
    !user.emailVerified ||
    !user.collegeId
  ) {
    redirect("/dashboard");
  }

  return { userId: session.user.id, collegeId: user.collegeId };
}
