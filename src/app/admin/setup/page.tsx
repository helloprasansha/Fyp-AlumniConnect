"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";

import { createPlatformAdmin } from "@/server/admin/create-platform-admin";

export default function AdminSetupPage() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (formData.get("password") !== formData.get("confirmPassword")) {
      setSuccess(false);
      setMessage("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      const result = await createPlatformAdmin(formData);
      setMessage(result.message);
      setSuccess(result.ok);
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold text-gray-900">
            One-time admin setup
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Create the first Platform Admin account for AlumniConnect.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 p-7 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Setup key
              </label>
              <input
                type="password"
                name="setupKey"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
                placeholder="Enter the ADMIN_SETUP_KEY from .env.local"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full name
              </label>
              <input
                type="text"
                name="name"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                name="email"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={8}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
                placeholder="At least 8 characters"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirm password
              </label>
              <input
                type="password"
                name="confirmPassword"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
                placeholder="Enter your password again"
              />
            </div>

            {message && (
              <p className="rounded-lg bg-[#F1F5EF] p-3 text-sm text-gray-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-lg bg-[#82977A] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#71866A] disabled:opacity-60"
            >
              {isPending ? "Creating admin..." : "Create platform admin"}
            </button>

            {success && (
              <p className="text-center text-sm text-gray-600">
                <Link
                  href="/login"
                  className="font-medium text-[#71866A] hover:underline"
                >
                  Go to sign in
                </Link>
              </p>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}
