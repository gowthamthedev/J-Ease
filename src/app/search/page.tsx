import type { CSSProperties } from "react";
import Link from "next/link";
import { List, Map as MapIcon, SearchX, SlidersHorizontal } from "lucide-react";
import { ProviderCard } from "@/components/ProviderCard";
import { AreaMap } from "@/components/map/AreaMap";
import { providerMarkers } from "@/lib/mapMarkers";
import { Button, LinkButton } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { DAY_FULL_NAMES } from "@/lib/availability";
import { CATEGORIES } from "@/lib/constants";
import { DistanceSlider } from "@/components/DistanceSlider";
import { LocalityOptions } from "@/components/LocalityOptions";
import { SORTS, SORT_LABELS, parseSearchParams } from "@/lib/search";
import { runSearch } from "@/lib/searchQuery";
import { getCurrentUser } from "@/lib/session";

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function SearchPage(props: PageProps<"/search">) {
  const [params, viewer] = await Promise.all([props.searchParams, getCurrentUser()]);
  const f = parseSearchParams(params);
  const { results, elsewhere, skills, origin, unmatchedQuery } = await runSearch(f, viewer);

  const showMap = params.view === "map";
  // Same search, other view: keep every current filter in the URL.
  const viewHref = (view: "list" | "map") => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (typeof v === "string" && k !== "view") qs.set(k, v);
    if (view === "map") qs.set("view", "map");
    return `/search?${qs}`;
  };

  const requestHref = (providerId: string, skillId: string) =>
    viewer
      ? `/requests/new?provider=${providerId}&skill=${skillId}`
      : `/login?next=${encodeURIComponent(`/requests/new?provider=${providerId}&skill=${skillId}`)}`;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <form className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="order-2 flex flex-col gap-4 lg:order-1">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="size-4" /> Filters
          </div>
          <Field label="Kind of help" htmlFor="cat">
            <Select id="cat" name="cat" defaultValue={f.cat}>
              <option value="">All kinds</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Near" htmlFor="area">
            <Select id="area" name="area" defaultValue={origin.isViewer ? "" : origin.name}>
              {viewer?.locality && <option value="">My area ({viewer.locality})</option>}
              <LocalityOptions />
            </Select>
          </Field>
          <DistanceSlider key={f.km} value={f.km} />
          <Field label="Session type" htmlFor="mode">
            <Select id="mode" name="mode" defaultValue={f.mode}>
              <option value="IN_PERSON">In person</option>
              <option value="ONLINE">Online</option>
            </Select>
          </Field>
          <Field label="Free on" htmlFor="day">
            <Select id="day" name="day" defaultValue={f.day ?? ""}>
              <option value="">Any day</option>
              {DAY_ORDER.map((d) => (
                <option key={d} value={d}>
                  {DAY_FULL_NAMES[d]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Max rate per hour (₹)" htmlFor="maxRate">
            <Input id="maxRate" name="maxRate" type="number" min={0} step={50} defaultValue={f.maxRate ?? ""} placeholder="Any" />
          </Field>
          <Field label="Minimum rating" htmlFor="minRating">
            <Select id="minRating" name="minRating" defaultValue={f.minRating || ""}>
              <option value="">Any rating</option>
              <option value="4">4★ and up</option>
              <option value="4.5">4.5★ and up</option>
            </Select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="verified" value="1" defaultChecked={f.verified} className="size-4 accent-loom-600" />
            Verified skills only
          </label>
          <Button type="submit">Apply filters</Button>
          <Link href="/search" className="text-center text-sm text-muted hover:text-ink">
            Clear all
          </Link>
        </aside>

        <section className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          <div className="flex gap-2">
            <label htmlFor="q" className="sr-only">
              Search skills
            </label>
            <Input id="q" name="q" defaultValue={f.q} placeholder="Try “gitar”, “fan repair” or “resume review”" className="h-12 text-base" />
            <Button type="submit" size="lg">
              Search
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-muted">
              <span className="font-semibold text-ink">{results.length}</span> {results.length === 1 ? "person" : "people"}{" "}
              near {origin.name}
              {skills.length > 0 && (
                <>
                  {" "}for{" "}
                  {skills.slice(0, 4).map((s, i) => (
                    <span key={s.id}>
                      {i > 0 && ", "}
                      <span className="font-medium text-loom-700">{s.name}</span>
                    </span>
                  ))}
                  {skills.length > 4 && ` and ${skills.length - 4} more`}
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
            <div className="flex rounded-[var(--radius-field)] border border-line bg-surface p-0.5 text-sm" role="group" aria-label="View">
              {(["list", "map"] as const).map((v) => (
                <Link
                  key={v}
                  href={viewHref(v)}
                  aria-current={(v === "map") === showMap ? "true" : undefined}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium ${(v === "map") === showMap ? "bg-brand text-white" : "text-muted hover:text-ink"}`}
                >
                  {v === "map" ? <MapIcon className="size-4" /> : <List className="size-4" />}
                  {v === "map" ? "Map" : "List"}
                </Link>
              ))}
            </div>
            {showMap && <input type="hidden" name="view" value="map" />}
            <label className="flex items-center gap-2 text-sm">
              <span className="whitespace-nowrap text-muted">Sort by</span>
              <Select name="sort" defaultValue={f.sort} className="h-9 w-40">
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {SORT_LABELS[s]}
                  </option>
                ))}
              </Select>
            </label>
            </div>
          </div>

          {showMap && results.length > 0 && (
            <AreaMap
              height={420}
              markers={[
                { id: "origin", lat: origin.lat, lng: origin.lng, label: origin.isViewer ? "You" : origin.name, kind: "origin" },
                ...providerMarkers(results),
              ]}
              circle={f.mode === "IN_PERSON" ? { lat: origin.lat, lng: origin.lng, radiusKm: f.km } : undefined}
            />
          )}

          {!viewer && (
            <p className="rounded-[var(--radius-field)] bg-loom-50 px-3 py-2 text-sm text-loom-700">
              Distances are from {origin.name}.{" "}
              <Link href="/login?next=/search" className="font-semibold underline">
                Log in
              </Link>{" "}
              to see distances from your area and send requests.
            </p>
          )}

          {results.length === 0 && elsewhere.length > 0 ? (
            <section className="flex flex-col gap-3">
              <div className="rounded-[var(--radius-field)] bg-turmeric-50 px-4 py-3 text-sm text-turmeric-700">
                Nobody within {f.km} km of {origin.name} matches. Here are the closest people offering{" "}
                {skills.length === 1 ? skills[0].name : "this"} anywhere in Tamil Nadu. Many also help online.
              </div>
              <ol className="stagger flex flex-col gap-3">
                {elsewhere.map((r, i) => (
                  <li key={r.candidate.userId} style={{ "--i": i } as CSSProperties}>
                    <ProviderCard
                      result={r}
                      actions={
                        <LinkButton href={`/providers/${r.candidate.userId}`} variant="secondary" size="sm">
                          Profile
                        </LinkButton>
                      }
                    />
                  </li>
                ))}
              </ol>
            </section>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-[var(--radius-panel)] border border-dashed border-line bg-surface px-6 py-14 text-center">
              <SearchX className="size-8 text-muted" />
              <p className="font-semibold">
                {unmatchedQuery ? `“${f.q}” doesn't match any skill on J-Ease yet.` : "Nobody matches these filters."}
              </p>
              <p className="max-w-md text-sm text-muted">
                {unmatchedQuery
                  ? "Try a simpler word, like “maths” or “plumber”, or browse a kind of help below."
                  : "Widen the distance, pick any day, or turn off “Verified skills only”."}
              </p>
              {viewer ? (
                <LinkButton href="/requests/new" variant="secondary">
                  Post a request anyway
                </LinkButton>
              ) : (
                <LinkButton href="/signup" variant="secondary">
                  Join and post a request
                </LinkButton>
              )}
            </div>
          ) : (
            <ol className="stagger flex flex-col gap-3">
              {results.map((r, i) => (
                <li key={r.candidate.userId} style={{ "--i": i } as CSSProperties}>
                  <ProviderCard
                    result={r}
                    rank={f.sort === "best" ? i + 1 : undefined}
                    actions={
                      <>
                        <LinkButton href={`/providers/${r.candidate.userId}`} variant="secondary" size="sm">
                          Profile
                        </LinkButton>
                        <LinkButton href={requestHref(r.candidate.userId, r.candidate.skill.skillId)} size="sm">
                          Request
                        </LinkButton>
                      </>
                    }
                  />
                </li>
              ))}
            </ol>
          )}
        </section>
      </form>
    </main>
  );
}
