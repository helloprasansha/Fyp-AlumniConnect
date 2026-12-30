import { redirect } from "next/navigation";

import { getCurrentUser } from "@/auth";

export const instant = false;

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-white px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold text-gray-900">
          Welcome, {user.name}!
        </h1>

        <p className="mt-2 text-gray-500">
          Welcome to your AlumniConnect dashboard.
        </p>

        <div className="mt-8 rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Your Account
          </h2>

          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <p>Name: {user.name}</p>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
