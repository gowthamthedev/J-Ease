import { requireUser } from "@/lib/session";

export default async function OnboardingPage() {
  const user = await requireUser("/onboarding");
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Set up your profile, {user.name.split(" ")[0]}</h1>
    </main>
  );
}
