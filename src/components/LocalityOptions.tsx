import { LOCALITIES, REGIONS } from "@/lib/geo";

/** <option>s for every known area, grouped by region. Use inside a <select>. */
export function LocalityOptions() {
  return (
    <>
      {REGIONS.map((region) => (
        <optgroup key={region} label={region === "Tamil Nadu" ? "Other towns in Tamil Nadu" : region}>
          {LOCALITIES.filter((l) => l.region === region).map((l) => (
            <option key={l.name} value={l.name}>
              {l.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
