import { format } from "date-fns";
import { RequestForm } from "@/components/RequestForm";
import { Avatar } from "@/components/ui/Avatar";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function NewRequestPage(props: PageProps<"/requests/new">) {
  const params = await props.searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const skillParam = one(params.skill);
  const providerParam = one(params.provider);
  const user = await requireUser(`/requests/new?${new URLSearchParams({ skill: skillParam, provider: providerParam })}`);

  const [skills, provider] = await Promise.all([
    db.skill.findMany({ select: { id: true, name: true, category: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
    providerParam && providerParam !== user.id
      ? db.user.findUnique({ where: { id: providerParam }, select: { id: true, name: true, headline: true, avatarVersion: true } })
      : null,
  ]);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Post a request</h1>
      <p className="mb-6 mt-2 text-muted">
        {provider
          ? "We'll send it straight to the person below, and you'll still see other good matches."
          : "Tell us what you need. We'll rank the best people nearby and explain why."}
      </p>
      {provider && (
        <div className="mb-4 flex items-center gap-3 rounded-[var(--radius-panel)] border border-loom-100 bg-loom-50 p-4">
          <Avatar name={provider.name} userId={provider.id} version={provider.avatarVersion} />
          <div>
            <p className="text-sm text-muted">Sending to</p>
            <p className="font-semibold">{provider.name}</p>
            {provider.headline && <p className="text-sm text-muted">{provider.headline}</p>}
          </div>
        </div>
      )}
      <RequestForm
        skills={skills}
        provider={provider ?? undefined}
        defaults={{
          skillId: skills.some((s) => s.id === skillParam) ? skillParam : "",
          locality: user.locality,
          minDate: format(new Date(), "yyyy-MM-dd"),
        }}
      />
    </main>
  );
}
