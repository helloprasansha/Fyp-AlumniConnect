"use server";

import { hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { colleges, users } from "@/db/schema";
import { requirePlatformAdmin } from "@/server/admin/require-platform-admin";

const collegeAdminSchema = z
  .object({
    collegeId: z.uuid("Select an approved college."),
    name: z.string().trim().min(3).max(150),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function createCollegeAdmin(formData: FormData) {
  await requirePlatformAdmin();

  const result = collegeAdminSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { ok: false, message: result.error.issues[0].message };
  }

  const { collegeId, name, email, password } = result.data;

  try {
    const [college] = await db
      .select({ id: colleges.id })
      .from(colleges)
      .where(and(eq(colleges.id, collegeId), eq(colleges.status, "approved")))
      .limit(1);

    if (!college) {
      return { ok: false, message: "Select an approved college." };
    }

    const [existingEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingEmail) {
      return { ok: false, message: "An account with this email already exists." };
    }

    const passwordHash = await hash(password, 12);

    await db.insert(users).values({
      collegeId: college.id,
      name,
      email,
      passwordHash,
      role: "college_admin",
      accountStatus: "active",
      emailVerified: true,
    });

    revalidatePath("/admin/college-admins");

    return {
      ok: true,
      message: "College admin created. They can now sign in.",
    };
  } catch (error) {
    console.error("College admin creation error:", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
