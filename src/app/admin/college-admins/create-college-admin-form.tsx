"use client";

import { useState, useTransition, type FormEvent } from "react";

import { createCollegeAdmin } from "@/server/admin/create-college-admin";

type ApprovedCollege = { id: string; name: string };

export default function CreateCollegeAdminForm({
  approvedColleges,
}: {
  approvedColleges: ApprovedCollege[];
}) {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await createCollegeAdmin(formData);
      setMessage(result.message);
      setSuccess(result.ok);

      if (result.ok) {
        form.reset();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-5">
      <h2 className="text-lg font-semibold">Create a college admin</h2>

      {approvedColleges.length === 0 ? (
        <p className="text-sm text-gray-600">
          Approve a college before creating a college admin for it.
        </p>
      ) : (
        <>
          <div>
            <label
              htmlFor="collegeId"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Approved college
            </label>
            <select
              id="collegeId"
              name="collegeId"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
            >
              <option value="">Select a college</option>
              {approvedColleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              name="name"
              required
              placeholder="Enter their full name"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              required
              placeholder="admin@college.edu.np"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              name="password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              required
              placeholder="Enter their password again"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#82977A]"
            />
          </div>

          {message && (
            <p
              className={`rounded-lg p-3 text-sm ${
                success
                  ? "bg-[#F1F5EF] text-gray-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-[#82977A] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#71866A] disabled:opacity-60"
          >
            {isPending ? "Creating..." : "Create college admin"}
          </button>
        </>
      )}
    </form>
  );
}
