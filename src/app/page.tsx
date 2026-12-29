import Link from "next/link";

const steps = [
  {
    title: "Your college registers",
    text: "The college sends its name, email domain and contact details.",
  },
  {
    title: "We review the request",
    text: "An admin checks the details and approves or rejects the college.",
  },
  {
    title: "Your community joins",
    text: "Student and alumni accounts are coming next, followed by mentorship.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
      <p className="text-lg font-semibold text-teal-700 dark:text-teal-400">
        AlumniConnect
      </p>

      <h1 className="mt-6 max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
        Learn from the people who sat in your classroom
      </h1>

      <p className="mt-6 max-w-xl text-lg text-gray-600 dark:text-gray-300">
        A private space for each college, where students can find alumni and ask
        them for guidance.
      </p>

      <Link
        href="/register-college"
        className="mt-8 inline-block rounded-lg bg-teal-700 px-6 py-3 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        Register your college
      </Link>

      <section className="mt-20 border-t pt-10">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <h3 className="font-semibold">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}