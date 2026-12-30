"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { users, verificationRequests } from "@/db/schema";
import { requireCollegeAdmin } from "@/server/college/require-college-admin";

const decisionSchema = z.object({
  id: z.uuid(),
  status: z.enum(["approved", "rejected"]),
  rejectionReason: z.string().trim().max(500).optional(),
});

export async function decideAlumniRequest(formData: FormData) {
  const { userId, collegeId } = await requireCollegeAdmin();

  const result = decisionSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    throw new Error("Invalid alumni verification decision.");
  }

  const { id, status, rejectionReason } = result.data;

  try {
    const decided = await db.transaction(async (tx) => {
      const [updatedRequest] = await tx
        .update(verificationRequests)
        .set({
          status,
          reviewedBy: userId,
          reviewedAt: new Date(),
          rejectionReason:
            status === "rejected" ? rejectionReason || null : null,
        })
        .where(
          and(
            eq(verificationRequests.id, id),
            eq(verificationRequests.collegeId, collegeId),
            eq(verificationRequests.status, "pending")
          )
        )
        .returning({ userId: verificationRequests.userId });

      if (!updatedRequest) {
        return false;
      }

      if (status === "approved") {
        await tx
          .update(users)
          .set({ accountStatus: "active", updatedAt: new Date() })
          .where(
            and(
              eq(users.id, updatedRequest.userId),
              eq(users.role, "alumni"),
              eq(users.emailVerified, true),
              eq(users.accountStatus, "pending")
            )
          );
      }

      return true;
    });

    if (!decided) {
      throw new Error(
        "This request is no longer pending or does not belong to your college."
      );
    }

    revalidatePath("/college-admin/verification-requests");
  } catch (error) {
    console.error("Alumni verification decision error:", error);
    throw new Error("Could not save the alumni verification decision.");
  }
}
