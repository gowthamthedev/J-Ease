import { PRIOR_MEAN, PRIOR_WEIGHT, TRUST_WEIGHTS, type TrustInput, type TrustParts } from "@/lib/reputation";

/** Explains each part of the trust score in plain words, with its weight and points. */
export function TrustBreakdown({ input, parts, bayes, score }: { input: TrustInput; parts: TrustParts; bayes: number; score: number }) {
  const rows: { key: keyof TrustParts; label: string; detail: string }[] = [
    {
      key: "rating",
      label: "Ratings",
      detail:
        input.ratingCount > 0
          ? `${bayes.toFixed(2)}★ adjusted from ${input.ratingCount} review${input.ratingCount === 1 ? "" : "s"}`
          : `Starts at ${PRIOR_MEAN}★ until reviews arrive`,
    },
    {
      key: "completion",
      label: "Finishes what they accept",
      detail: input.accepted > 0 ? `${input.completed} of ${input.accepted} accepted jobs completed` : "No accepted jobs yet",
    },
    {
      key: "verification",
      label: "Verified skills",
      detail: input.totalSkills > 0 ? `${input.verifiedSkills} of ${input.totalSkills} skills verified` : "No skills listed",
    },
    { key: "experience", label: "Experience", detail: `${input.completed} completed job${input.completed === 1 ? "" : "s"}` },
  ];

  return (
    <div className="text-sm">
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.key}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium">{r.label}</span>
              <span className="tabular-nums text-muted">
                {(TRUST_WEIGHTS[r.key] * parts[r.key] * 100).toFixed(1)} / {Math.round(TRUST_WEIGHTS[r.key] * 100)}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper">
              <div className="weave h-full bg-leaf-500" style={{ width: `${parts[r.key] * 100}%` }} />
            </div>
            <p className="mt-0.5 text-xs text-muted">{r.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between border-t border-line pt-2 font-semibold">
        <span>Trust score</span>
        <span className="tabular-nums text-loom-700">{score.toFixed(1)}</span>
      </p>
      <p className="mt-2 text-xs text-muted">
        Ratings start from {PRIOR_MEAN}★ as if there were {PRIOR_WEIGHT} average reviews, so one 5★ review can&apos;t
        outrank a long track record.
      </p>
    </div>
  );
}
