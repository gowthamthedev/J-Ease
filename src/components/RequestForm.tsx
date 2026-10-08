"use client";

import { ChevronDown, Loader2, MapPin, Sparkles } from "lucide-react";
import { useActionState, useEffect, useId, useState } from "react";
import { detectAreaFromIp } from "@/actions/detectArea";
import { createRequest } from "@/actions/requests";
import type { RewriteResult } from "@/lib/requestRewriteTypes";
import { LocalityOptions } from "@/components/LocalityOptions";
import { SkillSearchField } from "@/components/SkillSearchField";
import { WhenPicker } from "@/components/WhenPicker";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { URGENCIES, URGENCY_LABELS, type Urgency } from "@/lib/constants";
import { isInServiceArea, nearestLocality } from "@/lib/geo";
import type { SkillDoc } from "@/lib/search";
import { inferSessionMode, skillAsksDuration } from "@/lib/sessionMode";

type LocSource = "profile" | "gps" | "ip" | "manual";

export function RequestForm({
  skills,
  defaults,
  provider,
}: {
  skills: SkillDoc[];
  defaults: { skillId: string; locality: string; minDate: string };
  provider?: { id: string; name: string };
}) {
  const [state, action, pending] = useActionState(createRequest, undefined);
  const initialSkill = skills.find((s) => s.id === defaults.skillId) ?? null;
  // A skill picked before the form opened (e.g. from a profile) sets the session type up front.
  const [initialHint] = useState(() => (initialSkill ? inferSessionMode(initialSkill.name, initialSkill.category) : null));
  const [mode, setMode] = useState<"IN_PERSON" | "ONLINE">(initialHint?.mode ?? "IN_PERSON");
  const [modeLocked, setModeLocked] = useState(initialHint?.locked ?? false);
  const [modeNote, setModeNote] = useState<string | null>(initialHint ? `${initialHint.reason} (${initialHint.confidence}% sure)` : null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locality, setLocality] = useState(defaults.locality);
  const [locSource, setLocSource] = useState<LocSource>(defaults.locality ? "profile" : "manual");
  const [locStatus, setLocStatus] = useState<"idle" | "locating" | "done" | "failed">("idle");
  const [durationMin, setDurationMin] = useState(60);
  const [start, setStart] = useState("");
  const [date, setDate] = useState("");
  const [budget, setBudget] = useState("");
  const [flexibleBudget, setFlexibleBudget] = useState(true);
  const [urgency, setUrgency] = useState<Urgency>("NORMAL");
  const [skillName, setSkillName] = useState(() => initialSkill?.name ?? "");
  const [skillCategory, setSkillCategory] = useState(() => initialSkill?.category ?? "");
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [rewriteOk, setRewriteOk] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const extrasId = useId();

  const draftLen = (title.trim() + description.trim()).length;
  const canRewrite = draftLen >= 8 && !rewriting && !pending;
  const askDuration = skillAsksDuration(skillName, skillCategory);
  const extrasSummary = [
    URGENCY_LABELS[urgency],
    flexibleBudget || !budget ? "Budget flexible" : `₹${budget}/hr`,
  ].join(" · ");

  useEffect(() => {
    let cancelled = false;

    async function detect() {
      setLocStatus("locating");

      const applyGps = () =>
        new Promise<boolean>((resolve) => {
          if (!navigator.geolocation) return resolve(false);
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              if (cancelled) return resolve(false);
              const point = { lat: pos.coords.latitude, lng: pos.coords.longitude };
              if (!isInServiceArea(point)) return resolve(false);
              const near = nearestLocality(point);
              setLocality(near.name);
              setLocSource("gps");
              setLocStatus("done");
              resolve(true);
            },
            () => resolve(false),
            { enableHighAccuracy: true, timeout: 9000, maximumAge: 60_000 },
          );
        });

      if (await applyGps()) return;

      const ip = await detectAreaFromIp();
      if (cancelled) return;
      if (ip.ok) {
        setLocality(ip.locality);
        setLocSource("ip");
        setLocStatus("done");
        return;
      }

      // Keep profile default if we have one.
      setLocStatus(defaults.locality ? "done" : "failed");
      if (defaults.locality) setLocSource("profile");
    }

    void detect();
    return () => {
      cancelled = true;
    };
  }, [defaults.locality]);

  function applySkillMode(skill: SkillDoc | null) {
    setSkillName(skill?.name ?? "");
    setSkillCategory(skill?.category ?? "");
    if (!skill) {
      setModeLocked(false);
      setModeNote(null);
      return;
    }
    const hint = inferSessionMode(skill.name, skill.category);
    if (!hint) {
      setModeLocked(false);
      setModeNote(null);
      return;
    }
    setMode(hint.mode);
    setModeLocked(hint.locked);
    setModeNote(`${hint.reason} (${hint.confidence}% sure)`);
  }

  async function onRewrite() {
    setRewriteError(null);
    setRewriteOk(false);
    setRewriting(true);
    try {
      const res = await fetch("/api/rewrite-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          skillName: skillName || undefined,
          skillCategory: skillCategory || undefined,
        }),
      });
      const result = (await res.json()) as RewriteResult;
      if (!result.ok) {
        setRewriteError(result.error);
        return;
      }
      setTitle(result.title);
      setDescription(result.description);
      setMode(result.mode);
      setModeLocked(result.modeLocked);
      setModeNote(`${result.modeReason} (${result.modeConfidence}% sure)`);
      setRewriteOk(true);
    } catch {
      setRewriteError("Could not reach the rewrite service. Try again.");
    } finally {
      setRewriting(false);
    }
  }

  const locBanner =
    locStatus === "locating"
      ? "Finding your area…"
      : locSource === "gps"
        ? `We fetched your live location near ${locality}. Change it below if that's wrong.`
        : locSource === "ip"
          ? `We fetched your area as ${locality} from your connection. Change it below if that's wrong.`
          : locSource === "profile" && locality
            ? `Using your profile area (${locality}). Change it below if this request is elsewhere.`
            : null;

  return (
    <form action={action} className="flex flex-col gap-6 rounded-[var(--radius-panel)] border border-line bg-surface p-5 sm:p-6">
      {provider && <input type="hidden" name="providerId" value={provider.id} />}
      <input type="hidden" name="urgency" value={urgency} />
      <input type="hidden" name="budget" value={flexibleBudget ? "" : budget} />

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">What you need</h2>
        <Field
          label="What do you need help with?"
          htmlFor="skillId"
          hint="Search by name or everyday words like “fan repair” or “blouse stitching”."
        >
          <SkillSearchField
            skills={skills}
            defaultSkillId={defaults.skillId}
            onSkillChange={applySkillMode}
          />
        </Field>

        <Field label="Title" htmlFor="title" hint="One line, e.g. “Beginner guitar lessons on Saturday”.">
          <Input
            id="title"
            name="title"
            maxLength={100}
            required
            value={title}
            disabled={rewriting}
            readOnly={rewriting}
            aria-busy={rewriting}
            onChange={(e) => {
              setRewriteOk(false);
              setTitle(e.target.value);
            }}
            className={cn(rewriting && "cursor-wait opacity-60")}
          />
        </Field>

        <Field label="Details" htmlFor="description" hint="Your level, what you want, anything to bring.">
          <div className="relative">
            {rewriting && (
              <div
                className="absolute inset-0 z-10 flex items-center justify-center rounded-[var(--radius-field)] bg-surface/75 backdrop-blur-[1px]"
                aria-live="polite"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-loom-200 bg-surface px-3 py-1.5 text-xs font-medium text-loom-700 shadow-sm">
                  <Loader2 className="size-3.5 animate-spin" />
                  Gemini is rewriting your text…
                </span>
              </div>
            )}
            <Textarea
              id="description"
              name="description"
              maxLength={500}
              value={description}
              disabled={rewriting}
              readOnly={rewriting}
              aria-busy={rewriting}
              onChange={(e) => {
                setRewriteOk(false);
                setDescription(e.target.value);
              }}
              className={cn("min-h-32 pb-12", rewriting && "cursor-wait opacity-60")}
              placeholder="e.g. I know a few chords, want to play one easy song by next month, free Saturday mornings"
            />
            <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
              <span className="truncate text-[11px] text-muted/80">{description.length}/500</span>
              <button
                type="button"
                disabled={!canRewrite}
                onClick={() => void onRewrite()}
                className={cn(
                  "pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm transition-[background-color,border-color,transform,opacity] duration-200",
                  canRewrite
                    ? "border-loom-200 bg-surface text-loom-700 hover:border-loom-400 hover:bg-loom-50 active:scale-[0.98]"
                    : "cursor-not-allowed border-line bg-paper text-muted opacity-70",
                )}
              >
                {rewriting ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                {rewriting ? "Rewriting…" : "Rewrite with AI"}
              </button>
            </div>
          </div>
          {rewriteOk && !rewriteError && (
            <p role="status" className="mt-1.5 text-xs text-leaf-700">
              Updated with AI
              {mode === "IN_PERSON" ? " and set session to In person" : " and set session to Online"}
              . You can still edit before posting.
            </p>
          )}
          {rewriteError && (
            <p role="alert" className="mt-1.5 text-xs text-chili-500">
              {rewriteError}
            </p>
          )}
        </Field>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Where & how</h2>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-medium">Session type</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["IN_PERSON", "ONLINE"] as const).map((m) => {
              const blocked = modeLocked && m === "ONLINE";
              return (
                <label
                  key={m}
                  className={cn(
                    "flex items-center gap-2 rounded-[var(--radius-field)] border px-3 py-2.5 text-sm",
                    blocked ? "cursor-not-allowed opacity-45" : "cursor-pointer",
                    mode === m ? "border-loom-600 bg-loom-50 text-loom-700" : "border-line",
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    value={m}
                    checked={mode === m}
                    disabled={blocked || rewriting}
                    onChange={() => {
                      if (blocked) return;
                      setMode(m);
                      setModeLocked(false);
                      setModeNote(null);
                    }}
                    className="accent-loom-600"
                  />
                  {m === "IN_PERSON" ? "In person" : "Online"}
                </label>
              );
            })}
          </div>
          {modeNote && (
            <p className="rounded-[var(--radius-field)] bg-loom-50 px-3 py-2 text-xs text-loom-700">
              {modeNote}
            </p>
          )}
        </fieldset>

        <Field
          label={mode === "IN_PERSON" ? "Where do you need this?" : "Your area"}
          htmlFor="locality"
          hint={mode === "ONLINE" ? "Only used to rank people near you first." : "Nearest neighbourhood we cover."}
        >
          {locBanner && (
            <p
              className={cn(
                "mb-2 flex items-start gap-2 rounded-[var(--radius-field)] px-3 py-2 text-xs",
                locStatus === "locating" ? "bg-paper text-muted" : "bg-loom-50 text-loom-700",
              )}
            >
              {locStatus === "locating" ? (
                <Loader2 className="mt-0.5 size-3.5 shrink-0 animate-spin" />
              ) : (
                <MapPin className="mt-0.5 size-3.5 shrink-0" />
              )}
              <span>{locBanner}</span>
            </p>
          )}
          <Select
            id="locality"
            name="locality"
            value={locality}
            required
            onChange={(e) => {
              setLocality(e.target.value);
              setLocSource("manual");
              setLocStatus("done");
            }}
          >
            <option value="" disabled>
              Pick an area
            </option>
            <LocalityOptions />
          </Select>
        </Field>
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">When</h2>
          <p className="mt-1 text-xs text-muted">
            {askDuration
              ? "Date first, then time, then length. Or tap Any day if you're flexible."
              : "Pick a preferred day and time if you have one. Job length is left open for this kind of work."}
          </p>
        </div>

        <WhenPicker
          minDate={defaults.minDate}
          date={date}
          start={start}
          durationMin={durationMin}
          askDuration={askDuration}
          onDateChange={setDate}
          onStartChange={setStart}
          onDurationChange={setDurationMin}
        />
      </section>

      <div className="rounded-[var(--radius-panel)] border border-dashed border-line bg-paper/40">
        <button
          type="button"
          aria-expanded={extrasOpen}
          aria-controls={extrasId}
          onClick={() => setExtrasOpen((o) => !o)}
          className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-paper/80 sm:px-4"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Extras (optional)</p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {extrasOpen ? "Urgency and budget. Skip if you are not sure." : extrasSummary}
            </p>
          </div>
          <ChevronDown
            className={cn(
              "size-5 shrink-0 text-muted transition-transform duration-200",
              extrasOpen && "rotate-180",
            )}
          />
        </button>

        <div
          id={extrasId}
          hidden={!extrasOpen}
          className={cn(
            "border-t border-line px-3.5 pb-4 pt-3 sm:px-4",
            extrasOpen && "animate-pop-in",
          )}
        >
          <div className="flex flex-col gap-4">
            <fieldset>
              <legend className="mb-2 text-sm font-medium">How soon?</legend>
              <div className="grid grid-cols-3 gap-2">
                {URGENCIES.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUrgency(u)}
                    className={cn(
                      "rounded-[var(--radius-field)] border px-2 py-2.5 text-sm font-medium transition-colors",
                      urgency === u
                        ? "border-loom-600 bg-loom-50 text-loom-700"
                        : "border-line bg-surface text-muted hover:border-loom-200 hover:text-ink",
                    )}
                  >
                    {URGENCY_LABELS[u]}
                  </button>
                ))}
              </div>
            </fieldset>

            <Field
              label="Budget per hour"
              htmlFor="budget"
              hint="Leave flexible if price isn't fixed. Matching still works either way."
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border bg-surface px-3 py-2.5 text-sm",
                    flexibleBudget ? "border-loom-600 bg-loom-50 text-loom-700" : "border-line",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={flexibleBudget}
                    onChange={(e) => {
                      setFlexibleBudget(e.target.checked);
                      if (e.target.checked) setBudget("");
                    }}
                    className="accent-loom-600"
                  />
                  Flexible / not sure
                </label>
                {!flexibleBudget && (
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                    <Input
                      id="budget"
                      type="number"
                      min={0}
                      max={10000}
                      step={50}
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. 300"
                      className="pl-7"
                    />
                  </div>
                )}
              </div>
            </Field>
          </div>
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
          {state.error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending || rewriting || !locality}>
        {pending ? "Posting…" : provider ? `Post and send to ${provider.name.split(" ")[0]}` : "Post request and see matches"}
      </Button>
    </form>
  );
}
