
"use server";

import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { colleges } from "@/db/schema";
import { requirePlatformAdmin } from "@/server/admin/require-platform-admin";

const decisionSchema = z.object({
  id: z.uuid(),
  status: z.enum(["approved", "rejected"]),
});

export async function decideCollege(formData: FormData) {
  await requirePlatformAdmin();

  const result = decisionSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    throw new Error("Invalid college decision.");
  }

  const { id, status } = result.data;

  try {
    await db
      .update(colleges)
      .set({ status })
      .where(and(eq(colleges.id, id), eq(colleges.status, "pending")));

    revalidatePath("/admin/colleges");
  } catch (error) {
    console.error("College decision error:", error);
    throw new Error("Could not save the college decision. Please try again.");
  }
}
