"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { colleges } from "@/db/schema";

const decisionSchema = z.object({
  id: z.uuid(),
  status: z.enum(["approved", "rejected"]),
});

export async function decideCollege(formData: FormData) {
  const { id, status } = decisionSchema.parse(Object.fromEntries(formData));

  await db.update(colleges).set({ status }).where(eq(colleges.id, id));

  revalidatePath("/admin/colleges");
}