import { createHash } from "crypto";
import { and, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import {
  emailVerificationTokens,
  users,
  verificationRequests,
} from "@/db/schema";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(
      new URL("/login?error=missing-token", origin)
    );
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");

  try {
    const result = await db.transaction(async (tx) => {
      const [verification] = await tx
        .select()
        .from(emailVerificationTokens)
        .where(
          and(
            eq(emailVerificationTokens.tokenHash, tokenHash),
            gt(emailVerificationTokens.expiresAt, new Date())
          )
        )
        .limit(1)
        .for("update");

      if (!verification) {
        return null;
      }

      const [user] = await tx
        .select({
          role: users.role,
          accountStatus: users.accountStatus,
          collegeId: users.collegeId,
        })
        .from(users)
        .where(eq(users.id, verification.userId))
        .limit(1)
        .for("update");

      if (
        !user ||
        user.accountStatus !== "pending" ||
        (user.role !== "student" && user.role !== "alumni")
      ) {
        return null;
      }

      await tx
        .update(users)
        .set({
          emailVerified: true,
          ...(user.role === "student" ? { accountStatus: "active" } : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.id, verification.userId));

      if (user.role === "alumni" && user.collegeId) {
        const [existingRequest] = await tx
          .select({ id: verificationRequests.id })
          .from(verificationRequests)
          .where(
            and(
              eq(verificationRequests.userId, verification.userId),
              eq(verificationRequests.status, "pending")
            )
          )
          .limit(1);

        if (!existingRequest) {
          await tx.insert(verificationRequests).values({
            userId: verification.userId,
            collegeId: user.collegeId,
            status: "pending",
          });
        }
      }

      await tx
        .delete(emailVerificationTokens)
        .where(eq(emailVerificationTokens.id, verification.id));

      return user.role;
    });

    if (!result) {
      return NextResponse.redirect(
        new URL("/login?error=invalid-token", origin)
      );
    }

    if (result === "alumni") {
      return NextResponse.redirect(
        new URL("/login?email-verified=true&awaiting-approval=true", origin)
      );
    }

    return NextResponse.redirect(
      new URL("/login?verified=true", origin)
    );
  } catch (error) {
    console.error("Email verification error:", error);

    return NextResponse.redirect(
      new URL("/login?error=verification-failed", origin)
    );
  }
}
