
import StudentRegistrationForm from "./student-registration-form";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold text-gray-900">
            Join AlumniConnect
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Create your student account and connect with your college community.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Student Registration
          </h2>

          <StudentRegistrationForm />
        </div>
      </div>
    </main>
  );
}
