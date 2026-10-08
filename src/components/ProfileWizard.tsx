"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, LocateFixed, Plus, Trash2 } from "lucide-react";
import { saveAvailability, saveBasics, saveLocation, saveSkills } from "@/actions/profile";
import { AvailabilityGrid } from "@/components/AvailabilityGrid";
import { AreaMap } from "@/components/map/AreaMap";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { LEVEL_LABELS, MODE_LABELS, USER_MODES, type UserMode } from "@/lib/constants";
import { LOCALITIES, findLocality, nearestLocality } from "@/lib/geo";

export type SkillOption = { id: string; name: string; category: string };
export type SkillRow = { skillId: string; level: number; ratePerHour: number; yearsExp: number; description: string };

export type ProfileDraft = {
  name: string;
  headline: string;
  bio: string;
  locality: string;
  lat: number;
  lng: number;
  radiusKm: number;
  mode: UserMode;
  skills: SkillRow[];
  availability: string[];
};

const STEPS = ["About you", "Where you are", "What you can do", "When you're free"] as const;

const blankSkill = (): SkillRow => ({ skillId: "", level: 3, ratePerHour: 200, yearsExp: 1, description: "" });

export function ProfileWizard({
  userId,
  initial,
  skillOptions,
  variant,
}: {
  userId: string;
  initial: ProfileDraft;
  skillOptions: SkillOption[];
  variant: "onboarding" | "edit";
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(variant === "edit" ? STEPS.length - 1 : 0);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const categories = [...new Set(skillOptions.map((s) => s.category))];
  const isLast = step === STEPS.length - 1;

  function goTo(index: number) {
    setError(undefined);
    setNotice(undefined);
    setStep(index);
    setFurthest((f) => Math.max(f, index));
  }

  function submit() {
    setError(undefined);
    setNotice(undefined);
    startTransition(async () => {
      const result =
        step === 0
          ? await saveBasics({ name: draft.name, headline: draft.headline, bio: draft.bio })
          : step === 1
            ? await saveLocation({
                locality: draft.locality,
                lat: draft.lat,
                lng: draft.lng,
                radiusKm: draft.radiusKm,
                mode: draft.mode,
              })
            : step === 2
              ? await saveSkills(draft.skills)
              : await saveAvailability(draft.availability, variant === "onboarding");

      if (result?.error) return setError(result.error);
      if (isLast) {
        router.push(`/providers/${userId}${variant === "onboarding" ? "?welcome=1" : ""}`);
        router.refresh();
      } else if (variant === "edit") {
        setNotice("Saved.");
      } else {
        goTo(step + 1);
      }
    });
  }

  function locateMe() {
    setError(undefined);
    if (!navigator.geolocation) return setError("Your browser can't share location. Pick your area instead.");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const near = nearestLocality(point);
        if (point.lat < 10.7 || point.lat > 11.35 || point.lng < 76.7 || point.lng > 77.3) {
          return setError("You seem to be outside Coimbatore. Pick your area from the list instead.");
        }
        setDraft((d) => ({ ...d, ...point, locality: near.name }));
        setNotice(`Location found near ${near.name}.`);
      },
      () => setError("We couldn't get your location. Pick your area from the list instead."),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function updateSkill(index: number, patch: Partial<SkillRow>) {
    set(
      "skills",
      draft.skills.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((label, i) => {
          const reachable = i <= furthest;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={!reachable || pending}
                onClick={() => goTo(i)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-[var(--radius-field)] border px-3 py-2 text-left text-sm transition-colors",
                  i === step ? "border-loom-600 bg-loom-50 text-loom-700" : "border-line bg-white text-muted",
                  reachable && i !== step && "hover:border-loom-200 hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    i === step ? "bg-loom-600 text-white" : i < furthest ? "bg-leaf-500 text-white" : "bg-paper",
                  )}
                >
                  {i < furthest && i !== step ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className="font-medium">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="rounded-[var(--radius-panel)] border border-line bg-white p-5 sm:p-6">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <Field label="Full name" htmlFor="name">
              <Input id="name" value={draft.name} onChange={(e) => set("name", e.target.value)} maxLength={60} />
            </Field>
            <Field
              label="Headline"
              htmlFor="headline"
              hint="One line people see next to your name, e.g. “PSG Tech · ECE, second year” or “Electrician, 10 years”."
            >
              <Input
                id="headline"
                value={draft.headline}
                onChange={(e) => set("headline", e.target.value)}
                maxLength={80}
              />
            </Field>
            <Field label="About you" htmlFor="bio" hint={`${draft.bio.length}/400 characters`}>
              <Textarea
                id="bio"
                value={draft.bio}
                onChange={(e) => set("bio", e.target.value)}
                maxLength={400}
                placeholder="What you're good at, how you like to help, or what you're looking to learn."
              />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Field label="Your area" htmlFor="locality" className="flex-1">
                <Select
                  id="locality"
                  value={draft.locality}
                  onChange={(e) => {
                    const loc = findLocality(e.target.value);
                    if (loc) setDraft((d) => ({ ...d, locality: loc.name, lat: loc.lat, lng: loc.lng }));
                  }}
                >
                  <option value="" disabled>
                    Pick your area
                  </option>
                  {LOCALITIES.map((l) => (
                    <option key={l.name} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button variant="secondary" onClick={locateMe}>
                <LocateFixed className="size-4" /> Use my location
              </Button>
            </div>

            <div>
              <p className="mb-1.5 text-sm font-medium">Fine-tune your spot</p>
              <AreaMap
                height={260}
                center={[draft.lat, draft.lng]}
                zoom={13}
                markers={
                  draft.locality
                    ? [{ id: "me", lat: draft.lat, lng: draft.lng, label: "You", sublabel: draft.locality, kind: "request" }]
                    : []
                }
                circle={draft.locality ? { lat: draft.lat, lng: draft.lng, radiusKm: draft.radiusKm } : undefined}
                onPick={(p) => {
                  if (p.lat < 10.7 || p.lat > 11.35 || p.lng < 76.7 || p.lng > 77.3) {
                    return setError("That spot is outside Coimbatore. Pick a point inside the city.");
                  }
                  setError(undefined);
                  setDraft((d) => ({ ...d, ...p, locality: nearestLocality(p).name }));
                }}
              />
              <p className="mt-1.5 text-xs text-muted">
                Click the map to move your pin. Only an approximate area is shown to others.
              </p>
            </div>

            <Field
              label={`How far you'll travel: ${draft.radiusKm} km`}
              htmlFor="radius"
              hint="You'll only be matched with in-person requests inside this distance."
            >
              <input
                id="radius"
                type="range"
                min={1}
                max={20}
                value={draft.radiusKm}
                onChange={(e) => set("radiusKm", Number(e.target.value))}
                className="accent-loom-600"
              />
            </Field>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-sm font-medium">How you can help</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {USER_MODES.map((m) => (
                  <label
                    key={m}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border px-3 py-2.5 text-sm",
                      draft.mode === m ? "border-loom-600 bg-loom-50 text-loom-700" : "border-line",
                    )}
                  >
                    <input
                      type="radio"
                      name="mode"
                      value={m}
                      checked={draft.mode === m}
                      onChange={() => set("mode", m)}
                      className="accent-loom-600"
                    />
                    {MODE_LABELS[m]}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              List what you can teach or do for others. If you only want to find help, skip this step.
            </p>
            {draft.skills.map((row, i) => (
              <div key={i} className="grid gap-3 rounded-[var(--radius-field)] border border-line p-4 sm:grid-cols-6">
                <Field label="Skill" className="sm:col-span-3">
                  <Select value={row.skillId} onChange={(e) => updateSkill(i, { skillId: e.target.value })}>
                    <option value="" disabled>
                      Choose a skill
                    </option>
                    {categories.map((c) => (
                      <optgroup key={c} label={c}>
                        {skillOptions
                          .filter((s) => s.category === c)
                          .map((s) => (
                            <option
                              key={s.id}
                              value={s.id}
                              disabled={draft.skills.some((r, j) => j !== i && r.skillId === s.id)}
                            >
                              {s.name}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </Select>
                </Field>
                <Field label="Level" className="sm:col-span-3">
                  <Select value={row.level} onChange={(e) => updateSkill(i, { level: Number(e.target.value) })}>
                    {[1, 2, 3, 4, 5].map((l) => (
                      <option key={l} value={l}>
                        {l} · {LEVEL_LABELS[l]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Rate per hour (₹)" hint="Use 0 if it's free." className="sm:col-span-2">
                  <Input
                    type="number"
                    min={0}
                    max={5000}
                    step={50}
                    value={row.ratePerHour}
                    onChange={(e) => updateSkill(i, { ratePerHour: Math.max(0, Math.round(Number(e.target.value))) })}
                  />
                </Field>
                <Field label="Years of experience" className="sm:col-span-2">
                  <Input
                    type="number"
                    min={0}
                    max={60}
                    value={row.yearsExp}
                    onChange={(e) => updateSkill(i, { yearsExp: Math.max(0, Math.round(Number(e.target.value))) })}
                  />
                </Field>
                <div className="flex items-end sm:col-span-2">
                  <Button
                    variant="danger"
                    className="w-full"
                    onClick={() =>
                      set(
                        "skills",
                        draft.skills.filter((_, j) => j !== i),
                      )
                    }
                  >
                    <Trash2 className="size-4" /> Remove
                  </Button>
                </div>
                <Field label="What you offer" className="sm:col-span-6">
                  <Input
                    value={row.description}
                    maxLength={200}
                    placeholder="e.g. Beginner chords and Tamil film songs"
                    onChange={(e) => updateSkill(i, { description: e.target.value })}
                  />
                </Field>
              </div>
            ))}
            {draft.skills.length < 8 && (
              <Button variant="secondary" className="self-start" onClick={() => set("skills", [...draft.skills, blankSkill()])}>
                <Plus className="size-4" /> Add a skill
              </Button>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              Tap the times you&apos;re usually free. Matching puts you higher for requests in these slots.
            </p>
            <AvailabilityGrid value={draft.availability} onChange={(v) => set("availability", v)} />
          </div>
        )}

        {(error || notice) && (
          <p
            role={error ? "alert" : "status"}
            className={cn(
              "mt-5 rounded-[var(--radius-field)] px-3 py-2 text-sm",
              error ? "bg-chili-50 text-chili-500" : "bg-leaf-50 text-leaf-700",
            )}
          >
            {error ?? notice}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <Button variant="ghost" disabled={step === 0 || pending} onClick={() => goTo(step - 1)}>
            Back
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending
              ? "Saving…"
              : variant === "edit"
                ? isLast
                  ? "Save and view profile"
                  : "Save"
                : isLast
                  ? "Finish profile"
                  : "Save and continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
