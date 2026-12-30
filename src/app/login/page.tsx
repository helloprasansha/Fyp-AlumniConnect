import LoginForm from "./login-form";

export const instant = false;

const verificationErrors: Record<string, string> = {
  "missing-token":
    "The verification link is missing its token. Please use the link from your email.",
  "invalid-token":
    "This verification link is invalid or has expired. Please try again.",
  "verification-failed":
    "Email verification could not be completed. Please try again later.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const alumniAwaitingApproval =
    params["email-verified"] === "true" &&
    params["awaiting-approval"] === "true";
  const studentVerified = params.verified === "true";
  const errorCode = typeof params.error === "string" ? params.error : "";
  const errorMessage = verificationErrors[errorCode];

  let notice: { text: string; isError: boolean } | null = null;

  if (alumniAwaitingApproval) {
    notice = {
      text: "Your email is verified. Your alumni account is waiting for College Admin approval before you can sign in.",
      isError: false,
    };
  } else if (studentVerified) {
    notice = {
      text: "Your email is verified. You can now sign in.",
      isError: false,
    };
  } else if (errorMessage) {
    notice = { text: errorMessage, isError: true };
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold text-gray-900">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Sign in to your AlumniConnect account.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 p-7 shadow-sm">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Sign in
          </h2>

          {notice && (
            <p
              className={`mb-6 rounded-lg p-3 text-sm ${
                notice.isError
                  ? "bg-red-50 text-red-700"
                  : "bg-[#F1F5EF] text-gray-700"
              }`}
            >
              {notice.text}
            </p>
          )}

          <LoginForm />
        </div>
      </div>
    </main>
  );
}
