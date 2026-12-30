import { createHash, randomBytes } from "crypto";
import { hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { Resend } from "resend";
import { z } from "zod";

import { db } from "@/db";
import { colleges, emailVerificationTokens, users } from "@/db/schema";

const accountSchema = z
  .object({
    name: z.string().trim().min(3).max(150),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type AccountRole = "student" | "alumni";

export async function registerAccount(formData: FormData, role: AccountRole) {
  const result = accountSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { message: result.error.issues[0].message };
  }

  const { name, email, password } = result.data;
  const emailDomain = email.split("@")[1];

  if (!emailDomain) {
    return { message: "Enter a valid college email address." };
  }

  try {
    const [college] = await db
      .select()
      .from(colleges)
      .where(
        and(
          eq(colleges.emailDomain, emailDomain),
          eq(colleges.status, "approved")
        )
      )
      .limit(1);

    if (!college) {
      return {
        message: "Your college is not registered or approved.",
      };
    }

    const [existingUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser) {
      return { message: "An account with this email already exists." };
    }

    const passwordHash = await hash(password, 12);

    const [newUser] = await db
      .insert(users)
      .values({
        collegeId: college.id,
        name,
        email,
        passwordHash,
        role,
        accountStatus: "pending",
        emailVerified: false,
      })
      .returning({ id: users.id });

    const rawToken = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await db
      .delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.userId, newUser.id));

    await db.insert(emailVerificationTokens).values({
      userId: newUser.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return {
        message: "Registration saved, but email service is not configured.",
      };
    }

    const resend = new Resend(apiKey);

    const appUrl = (
      process.env.AUTH_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000"
    ).replace(/\/$/, "");

    const verificationUrl = `${appUrl}/verify-email?token=${rawToken}`;

    const recipientEmail =
      process.env.NODE_ENV === "development"
        ? process.env.RESEND_TEST_EMAIL || email
        : email;

    const safeName = name.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[character];
    });

    const { error } = await resend.emails.send({
      from:
        process.env.RESEND_FROM_EMAIL ||
        "AlumniConnect <onboarding@resend.dev>",
      to: recipientEmail,
      subject: "Verify your AlumniConnect account",
      html: `
        <h2>Welcome to AlumniConnect!</h2>
        <p>Hello ${safeName},</p>
        <p>Please verify your email address by clicking the link below.</p>
        <p><a href="${verificationUrl}">Verify my email</a></p>
        <p>This link expires in 30 minutes.</p>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return {
        message:
          "Your account was created, but the verification email could not be sent.",
      };
    }

    return {
      message:
        "Registration successful! Check your email to verify your account.",
    };
  } catch (error) {
    console.error("Account registration error:", error);
    return {
      message: "Something went wrong. Please try again.",
    };
  }
}
