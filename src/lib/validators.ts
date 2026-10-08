import { z } from "zod";
import { REQUEST_MODES, URGENCIES, USER_MODES } from "@/lib/constants";
import { SERVICE_AREA } from "@/lib/geo";

const OUTSIDE_AREA = `J-Ease currently works in ${SERVICE_AREA.name}. Pick a location inside it.`;

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(6, "Use at least 6 characters for your password.").max(100),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password."),
});

export const forgotSchema = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
});

export const resetSchema = z
  .object({
    token: z.string().min(20, "This reset link isn't valid. Request a new one."),
    password: z.string().min(6, "Use at least 6 characters for your password.").max(100),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "The two passwords don't match.", path: ["confirm"] });

export type FormState = { error?: string; ok?: boolean; message?: string; devLink?: string } | undefined;

export const basicsSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60),
  headline: z.string().trim().max(80, "Keep the headline under 80 characters."),
  bio: z.string().trim().max(400, "Keep the bio under 400 characters."),
});

export const locationSchema = z.object({
  locality: z.string().trim().min(1, "Pick your area."),
  lat: z.number().min(SERVICE_AREA.minLat, OUTSIDE_AREA).max(SERVICE_AREA.maxLat, OUTSIDE_AREA),
  lng: z.number().min(SERVICE_AREA.minLng, OUTSIDE_AREA).max(SERVICE_AREA.maxLng, OUTSIDE_AREA),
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

export const DURATIONS = [30, 60, 90, 120, 180] as const;

export const requestSchema = z
  .object({
    skillId: z.string().min(1, "Pick the kind of help you need."),
    title: z.string().trim().min(4, "Give your request a short title.").max(100),
    description: z.string().trim().max(500, "Keep the description under 500 characters."),
    locality: z.string().trim().min(1, "Pick the area where you need help."),
    mode: z.enum(REQUEST_MODES),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
    start: z.string().regex(/^\d{2}:\d{2}$/).or(z.literal("")),
    durationMin: z.coerce.number().refine((n) => (DURATIONS as readonly number[]).includes(n), "Pick a duration."),
    budget: z.union([z.literal(""), z.coerce.number().int().min(0).max(10000, "Keep the budget under ₹10,000.")]),
    urgency: z.enum(URGENCIES),
    providerId: z.string().optional(),
  })
  .refine((d) => !d.date || d.start, { message: "Pick a start time for that date.", path: ["start"] });

export const reviewSchema = z.object({
  requestId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Pick a star rating.").max(5),
  comment: z.string().trim().max(400, "Keep your review under 400 characters."),
  tags: z.array(z.string()).max(5),
});

export const messageSchema = z.object({
  body: z.string().trim().min(1, "Type a message first.").max(1000, "Keep messages under 1000 characters."),
});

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
