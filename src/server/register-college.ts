"use server";

import { z } from "zod";
import { db } from "@/db";
import { colleges } from "@/db/schema";

const collegeSchema = z.object({
  name: z.string().trim().min(3, "College name is too short").max(150),
  emailDomain: z
    .string()
    .trim()
    .toLowerCase()
    .max(255)
    .regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Enter a domain like college.edu.np"),
  address: z.string().trim().min(3, "Address is too short").max(255),
  contactEmail: z.email("Enter a valid email").max(255),
});

export async function registerCollege(
  prevState: { message: string },
  formData: FormData
) {
  const result = collegeSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { message: result.error.issues[0].message };
  }

  try {
    const added = await db
      .insert(colleges)
      .values(result.data)
      .onConflictDoNothing()
      .returning();

    if (added.length === 0) {
      return { message: "This email domain is already registered." };
    }
  } catch (error) {
    console.error(error);
    return { message: "Something went wrong. Please try again." };
  }

  return { message: "Registered! Waiting for approval." };
}