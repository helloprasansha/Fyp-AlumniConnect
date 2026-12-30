"use server";

import { registerAccount } from "@/server/register-account";

export async function registerAlumni(formData: FormData) {
  return registerAccount(formData, "alumni");
}
