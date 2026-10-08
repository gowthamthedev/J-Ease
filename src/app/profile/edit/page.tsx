import Link from "next/link";
import { PhotoManager } from "@/components/PhotoManager";
import { ProfileWizard } from "@/components/ProfileWizard";
import { db } from "@/lib/db";
import { loadProfileDraft } from "@/lib/profile";
import { requireUser } from "@/lib/session";

export default async function EditProfilePage() {
  const user = await requireUser("/profile/edit");
  const [{ draft, skillOptions }, photos] = await Promise.all([
    loadProfileDraft(user.id),
    db.workPhoto.findMany({ where: { userId: user.id }, select: { id: true, caption: true }, orderBy: { createdAt: "asc" } }),
  ]);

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
      <div className="flex flex-col gap-6">
        <PhotoManager userId={user.id} name={user.name} avatarVersion={user.avatarVersion} photos={photos} />
        <ProfileWizard userId={user.id} initial={draft} skillOptions={skillOptions} variant="edit" />
      </div>
    </main>
  );
}
