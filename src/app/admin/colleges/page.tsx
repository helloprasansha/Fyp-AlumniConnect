import { Suspense } from "react";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { requirePlatformAdmin } from "@/server/admin/require-platform-admin";
import { decideCollege } from "@/server/college/decide-college";
import { getPendingColleges } from "@/server/college/get-pending-colleges";

async function PendingColleges() {
  await connection();
  const list = await getPendingColleges();

  if (list.length === 0) {
    return <p>No colleges are waiting.</p>;
  }

  return (
    <ul className="space-y-3">
      {list.map((college) => (
        <li key={college.id} className="rounded-lg border p-4">
          <p className="font-bold">{college.name}</p>
          <p>{college.emailDomain}</p>
          <p>{college.address}</p>
          <p>{college.contactEmail}</p>

          <form action={decideCollege} className="mt-3 flex gap-2">
            <input type="hidden" name="id" value={college.id} />
            <Button type="submit" name="status" value="approved">
              Approve
            </Button>
            <Button type="submit" name="status" value="rejected" variant="outline">
              Reject
            </Button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export const instant = false;

export default async function AdminCollegesPage() {
  await requirePlatformAdmin();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Pending colleges</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <PendingColleges />
      </Suspense>
    </main>
  );
}