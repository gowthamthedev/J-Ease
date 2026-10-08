import Link from "next/link";
import { ProfileWizard } from "@/components/ProfileWizard";
import { loadProfileDraft } from "@/lib/profile";
import { requireUser } from "@/lib/session";

export default async function EditProfilePage() {
  const user = await requireUser("/profile/edit");
  const { draft, skillOptions } = await loadProfileDraft(user.id);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">Edit your profile</h1>
          <p className="mt-2 text-muted">Each section saves on its own.</p>
        </div>
        <Link href={`/providers/${user.id}`} className="text-sm font-semibold text-loom-600 hover:underline">
          View public profile
        </Link>
      </div>
      <ProfileWizard userId={user.id} initial={draft} skillOptions={skillOptions} variant="edit" />
    </main>
  );
}
