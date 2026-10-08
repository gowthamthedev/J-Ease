import { z } from "zod";
import { USER_MODES } from "@/lib/constants";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(6, "Use at least 6 characters for your password.").max(100),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password."),
});

export type FormState = { error?: string; ok?: boolean } | undefined;

export const basicsSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60),
  headline: z.string().trim().max(80, "Keep the headline under 80 characters."),
  bio: z.string().trim().max(400, "Keep the bio under 400 characters."),
});

export const locationSchema = z.object({
  locality: z.string().trim().min(1, "Pick your area."),
  lat: z.number().min(10.7, "That location is outside Coimbatore.").max(11.35, "That location is outside Coimbatore."),
  lng: z.number().min(76.7, "That location is outside Coimbatore.").max(77.3, "That location is outside Coimbatore."),
  radiusKm: z.number().min(1).max(30),
  mode: z.enum(USER_MODES),
});

export const skillsSchema = z
  .array(
    z.object({
      skillId: z.string().min(1, "Pick a skill for every row."),
      level: z.number().int().min(1).max(5),
      ratePerHour: z.number().int().min(0, "Rates can't be negative.").max(5000, "Keep rates under ₹5,000 an hour."),
      yearsExp: z.number().int().min(0).max(60),
      description: z.string().trim().max(200, "Keep each skill description under 200 characters."),
    }),
  )
  .max(8, "You can list up to 8 skills.")
  .refine((rows) => new Set(rows.map((r) => r.skillId)).size === rows.length, "Each skill can only be listed once.");

export const availabilitySchema = z.array(z.string().regex(/^[0-6]:(morning|afternoon|evening)$/)).max(21);

/** First validation message, phrased for the user. */
export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

/** Only allow same-site relative redirects. */
export function safeNext(value: FormDataEntryValue | null, fallback = "/dashboard"): string {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}
