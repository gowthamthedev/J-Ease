import { redirect } from "next/navigation";
import { ProfileWizard } from "@/components/ProfileWizard";
import { loadProfileDraft } from "@/lib/profile";
import { requireUser } from "@/lib/session";

export default async function OnboardingPage() {
  const user = await requireUser("/onboarding");
  if (user.onboarded) redirect("/profile/edit");
  const { draft, skillOptions } = await loadProfileDraft(user.id);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Set up your profile</h1>
      <p className="mb-8 mt-2 text-muted">
        Four short steps. This is what we use to match you with people nearby.
      </p>
      <ProfileWizard userId={user.id} initial={draft} skillOptions={skillOptions} variant="onboarding" />
    </main>
  );
}
