"use server";

import { registerAccount } from "@/server/register-account";

export async function registerStudent(formData: FormData) {
  return registerAccount(formData, "student");
}
