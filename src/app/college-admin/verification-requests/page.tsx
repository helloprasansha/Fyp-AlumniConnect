import { Button } from "@/components/ui/button";
import { decideAlumniRequest } from "@/server/alumni/decide-alumni-request";
import { getPendingAlumniRequests } from "@/server/alumni/get-pending-alumni-requests";

export const instant = false;

export default async function CollegeAdminRequestsPage() {
  const requests = await getPendingAlumniRequests();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Pending alumni verification requests
      </h1>

      {requests.length === 0 ? (
        <p>No alumni are waiting for verification in your college.</p>
      ) : (
        <ul className="space-y-3">
          {requests.map((request) => (
            <li key={request.id} className="rounded-lg border p-4">
              <p className="font-bold">{request.name}</p>
              <p>{request.email}</p>
              <p className="text-sm text-gray-600">
                Email verified: {request.emailVerified ? "Yes" : "No"}
              </p>
              <p className="text-sm text-gray-500">
                Requested:{" "}
                {request.createdAt.toLocaleString("en-US", {
                  timeZone: "UTC",
                })}
              </p>

              <form action={decideAlumniRequest} className="mt-3 space-y-2">
                <input type="hidden" name="id" value={request.id} />
                <input
                  type="text"
                  name="rejectionReason"
                  placeholder="Reason (optional, for rejection)"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#82977A]"
                />
                <div className="flex gap-2">
                  <Button type="submit" name="status" value="approved">
                    Approve
                  </Button>
                  <Button
                    type="submit"
                    name="status"
                    value="rejected"
                    variant="outline"
                  >
                    Reject
                  </Button>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
