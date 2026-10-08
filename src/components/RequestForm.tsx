"use client";

import { useActionState, useState } from "react";
import { createRequest } from "@/actions/requests";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { URGENCIES, URGENCY_LABELS } from "@/lib/constants";
import { LOCALITIES } from "@/lib/geo";
import type { SkillOption } from "@/components/ProfileWizard";

const DURATION_OPTIONS = [
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hours" },
  { value: 120, label: "2 hours" },
  { value: 180, label: "3 hours" },
];

export function RequestForm({
  skills,
  defaults,
  provider,
}: {
  skills: SkillOption[];
  defaults: { skillId: string; locality: string; minDate: string };
  provider?: { id: string; name: string };
}) {
  const [state, action, pending] = useActionState(createRequest, undefined);
  const [mode, setMode] = useState<"IN_PERSON" | "ONLINE">("IN_PERSON");
  const categories = [...new Set(skills.map((s) => s.category))];

  return (
    <form action={action} className="flex flex-col gap-5 rounded-[var(--radius-panel)] border border-line bg-white p-5 sm:p-6">
      {provider && <input type="hidden" name="providerId" value={provider.id} />}

      <Field label="What do you need help with?" htmlFor="skillId">
        <Select id="skillId" name="skillId" defaultValue={defaults.skillId} required>
          <option value="" disabled>
            Choose a skill
          </option>
          {categories.map((c) => (
            <optgroup key={c} label={c}>
              {skills
                .filter((s) => s.category === c)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </Select>
      </Field>

      <Field label="Title" htmlFor="title" hint="One line, e.g. “Beginner guitar lessons on Saturday”.">
        <Input id="title" name="title" maxLength={100} required />
      </Field>

      <Field label="Details" htmlFor="description" hint="Your level, what you want to achieve, anything to bring.">
        <Textarea id="description" name="description" maxLength={500} />
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">Session type</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["IN_PERSON", "ONLINE"] as const).map((m) => (
            <label
              key={m}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border px-3 py-2.5 text-sm",
                mode === m ? "border-loom-600 bg-loom-50 text-loom-700" : "border-line",
              )}
            >
              <input
                type="radio"
                name="mode"
                value={m}
                checked={mode === m}
                onChange={() => setMode(m)}
                className="accent-loom-600"
              />
              {m === "IN_PERSON" ? "In person" : "Online"}
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        label={mode === "IN_PERSON" ? "Where" : "Your area"}
        htmlFor="locality"
        hint={mode === "ONLINE" ? "Used only to show people near you first." : undefined}
      >
        <Select id="locality" name="locality" defaultValue={defaults.locality} required>
          <option value="" disabled>
            Pick an area
          </option>
          {LOCALITIES.map((l) => (
            <option key={l.name} value={l.name}>
              {l.name}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date" htmlFor="date" hint="Optional">
          <Input id="date" name="date" type="date" min={defaults.minDate} />
        </Field>
        <Field label="Start time" htmlFor="start">
          <Input id="start" name="start" type="time" defaultValue="10:00" step={900} />
        </Field>
        <Field label="Duration" htmlFor="durationMin">
          <Select id="durationMin" name="durationMin" defaultValue={60}>
            {DURATION_OPTIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Budget per hour (₹)" htmlFor="budget" hint="Optional. Leave empty if you're flexible.">
          <Input id="budget" name="budget" type="number" min={0} max={10000} step={50} />
        </Field>
        <Field label="How soon?" htmlFor="urgency">
          <Select id="urgency" name="urgency" defaultValue="NORMAL">
            {URGENCIES.map((u) => (
              <option key={u} value={u}>
                {URGENCY_LABELS[u]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
          {state.error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Posting…" : provider ? `Post and send to ${provider.name.split(" ")[0]}` : "Post request and see matches"}
      </Button>
    </form>
  );
}
