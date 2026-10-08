import { describe, expect, it } from "vitest";
import { distanceKm, findLocality, formatKm, nearestLocality } from "@/lib/geo";

describe("geo", () => {
  it("returns zero for the same point", () => {
    expect(distanceKm({ lat: 11, lng: 77 }, { lat: 11, lng: 77 })).toBe(0);
  });

  it("measures Peelamedu to Hope College as roughly a kilometre", () => {
    const d = distanceKm(findLocality("Peelamedu")!, findLocality("hope college")!);
    expect(d).toBeGreaterThan(0.5);
    expect(d).toBeLessThan(2);
  });

  it("measures Peelamedu to Vadavalli as over ten kilometres", () => {
    expect(distanceKm(findLocality("Peelamedu")!, findLocality("Vadavalli")!)).toBeGreaterThan(10);
  });

  it("finds the nearest locality", () => {
    expect(nearestLocality({ lat: 11.026, lng: 76.943 }).name).toBe("Saibaba Colony");
  });

  it("formats distances", () => {
    expect(formatKm(0.42)).toBe("400 m");
    expect(formatKm(3.26)).toBe("3.3 km");
    expect(formatKm(14.6)).toBe("15 km");
  });
});
