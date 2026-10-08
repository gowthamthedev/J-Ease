import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Hi, {user.name.split(" ")[0]}</h1>
      <p className="mt-2 text-muted">Your requests and jobs will show up here.</p>
    </main>
  );
}
