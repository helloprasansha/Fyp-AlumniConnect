
"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { registerStudent } from "@/server/student/register-student";

export default function StudentRegistrationForm() {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await registerStudent(formData);
      setMessage(result.message);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Full name
        </label>
        <input
          type="text"
          name="name"
          required
          placeholder="Enter your full name"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          College email
        </label>
        <input
          type="email"
          name="email"
          required
          placeholder="yourname@college.edu.np"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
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
          placeholder="At least 8 characters"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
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
          placeholder="Enter your password again"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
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
        {isPending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#71866A] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
