"use server";

import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { blocksToSlots } from "@/lib/availability";
import { db } from "@/lib/db";
import { findLocality } from "@/lib/geo";
import { requireActionUser } from "@/lib/session";
import {
  availabilitySchema,
  basicsSchema,
  firstIssue,
  locationSchema,
  skillsSchema,
  type FormState,
} from "@/lib/validators";

export async function saveBasics(input: z.input<typeof basicsSchema>): Promise<FormState> {
  const user = await requireActionUser();
  const parsed = basicsSchema.safeParse(input);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath(`/providers/${user.id}`);
  return { ok: true };
}

export async function saveLocation(input: z.input<typeof locationSchema>): Promise<FormState> {
  const user = await requireActionUser();
  const parsed = locationSchema.safeParse(input);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  if (!findLocality(parsed.data.locality)) return { error: "Pick an area from the list." };
  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath(`/providers/${user.id}`);
  return { ok: true };
}

export async function saveSkills(input: z.input<typeof skillsSchema>): Promise<FormState> {
  const user = await requireActionUser();
  const parsed = skillsSchema.safeParse(input);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const rows = parsed.data;

  const known = await db.skill.count({ where: { id: { in: rows.map((r) => r.skillId) } } });
  if (known !== rows.length) return { error: "One of those skills no longer exists. Refresh and try again." };

  // Upsert keeps quiz results and endorsements on skills the user keeps.
  await db.$transaction([
    db.userSkill.deleteMany({ where: { userId: user.id, skillId: { notIn: rows.map((r) => r.skillId) } } }),
    ...rows.map(({ skillId, ...fields }) =>
      db.userSkill.upsert({
        where: { userId_skillId: { userId: user.id, skillId } },
        create: { userId: user.id, skillId, ...fields },
        update: fields,
      }),
    ),
  ]);
  revalidatePath(`/providers/${user.id}`);
  return { ok: true };
}

export async function saveAvailability(keys: string[], finishOnboarding = false): Promise<FormState> {
  const user = await requireActionUser();
  const parsed = availabilitySchema.safeParse(keys);
  if (!parsed.success) return { error: "Some of those time slots aren't valid. Refresh and try again." };

  await db.$transaction([
    db.availability.deleteMany({ where: { userId: user.id } }),
    db.availability.createMany({ data: blocksToSlots(parsed.data).map((s) => ({ ...s, userId: user.id })) }),
    ...(finishOnboarding ? [db.user.update({ where: { id: user.id }, data: { onboarded: true } })] : []),
  ]);
  revalidatePath(`/providers/${user.id}`);
  return { ok: true };
}
