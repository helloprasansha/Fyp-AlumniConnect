import { eq } from "drizzle-orm";

import { db } from "@/db";
import { colleges, users } from "@/db/schema";
import { requirePlatformAdmin } from "@/server/admin/require-platform-admin";
import CreateCollegeAdminForm from "./create-college-admin-form";

export const instant = false;

export default async function CollegeAdminsPage() {
  await requirePlatformAdmin();

  const approvedColleges = await db
    .select({ id: colleges.id, name: colleges.name })
    .from(colleges)
    .where(eq(colleges.status, "approved"));

  const collegeAdmins = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      collegeName: colleges.name,
    })
    .from(users)
    .innerJoin(colleges, eq(users.collegeId, colleges.id))
    .where(eq(users.role, "college_admin"));

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">College admins</h1>

      <CreateCollegeAdminForm approvedColleges={approvedColleges} />

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Existing college admins</h2>

        {collegeAdmins.length === 0 ? (
          <p>No college admins have been created yet.</p>
        ) : (
          <ul className="space-y-3">
            {collegeAdmins.map((admin) => (
              <li key={admin.id} className="rounded-lg border p-4">
                <p className="font-bold">{admin.name}</p>
                <p>{admin.email}</p>
                <p className="text-sm text-gray-600">{admin.collegeName}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
