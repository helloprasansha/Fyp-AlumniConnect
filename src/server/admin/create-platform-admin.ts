"use server";

import { timingSafeEqual } from "crypto";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema";
import { clearAttempts, consumeAttempt, getClientIp } from "@/server/rate-limit";

const setupSchema = z.object({
  setupKey: z.string().min(1),
  name: z.string().trim().min(3).max(150),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(100),
});

function hasValidSetupKey(provided: string) {
  const expected = process.env.ADMIN_SETUP_KEY;

  if (!expected) {
    return false;
  }

  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

export async function createPlatformAdmin(formData: FormData) {
  const rateLimitKey = `setup:${await getClientIp()}`;

  if (!(await consumeAttempt(rateLimitKey))) {
    return {
      ok: false,
      message: "Too many setup attempts. Please wait a few minutes and try again.",
    };
  }

  const result = setupSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { ok: false, message: result.error.issues[0].message };
  }

  if (!hasValidSetupKey(result.data.setupKey)) {
    return { ok: false, message: "Invalid setup key." };
  }

  const { name, email, password } = result.data;

  try {
    const [existingAdmin] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, "platform_admin"))
      .limit(1);

    if (existingAdmin) {
      return {
        ok: false,
        message: "A platform admin already exists. Setup is closed.",
      };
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
      name,
      email,
      passwordHash,
      role: "platform_admin",
      collegeId: null,
      accountStatus: "active",
      emailVerified: true,
    });

    await clearAttempts(rateLimitKey);

    return {
      ok: true,
      message: "Platform admin created. You can now sign in.",
    };
  } catch (error) {
    console.error("Platform admin setup error:", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
