import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function requirePlatformAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [user] = await db
    .select({
      role: users.role,
      accountStatus: users.accountStatus,
      emailVerified: users.emailVerified,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (
    !user ||
    user.role !== "platform_admin" ||
    user.accountStatus !== "active" ||
    !user.emailVerified
  ) {
    redirect("/dashboard");
  }

  return session.user;
}
