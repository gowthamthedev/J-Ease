import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { POSTGRES_SCHEMA, SQLITE_SCHEMA, toPostgres } from "../scripts/pg-schema.mjs";

const normalise = (s: string) => s.replace(/\r\n/g, "\n");

describe("Postgres schema for the hosted site", () => {
  it("is generated from the SQLite schema and up to date", () => {
    const expected = toPostgres(readFileSync(SQLITE_SCHEMA, "utf8"));
    expect(normalise(readFileSync(POSTGRES_SCHEMA, "utf8"))).toBe(normalise(expected));
  });

  it("only swaps the datasource and generator", () => {
    const pg = readFileSync(POSTGRES_SCHEMA, "utf8");
    expect(pg).toContain('provider  = "postgresql"');
    expect(pg).toContain('directUrl = env("DATABASE_URL_UNPOOLED")');
    expect(pg).toContain("rhel-openssl-3.0.x");
    const models = (s: string) => normalise(s).slice(normalise(s).indexOf("model User"));
    expect(models(pg)).toBe(models(readFileSync(SQLITE_SCHEMA, "utf8")));
  });
});
