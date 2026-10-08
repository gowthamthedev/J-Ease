import "server-only";
import type { ProfileDraft, SkillOption } from "@/components/ProfileWizard";
import { slotsToBlocks } from "@/lib/availability";
import { USER_MODES, type UserMode } from "@/lib/constants";
import { db } from "@/lib/db";

export async function loadProfileDraft(userId: string): Promise<{ draft: ProfileDraft; skillOptions: SkillOption[] }> {
  const [user, skills] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: userId },
      include: { skills: true, availability: true },
    }),
    db.skill.findMany({ select: { id: true, name: true, category: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
  ]);
  return {
    skillOptions: skills,
    draft: {
      name: user.name,
      headline: user.headline,
      bio: user.bio,
      locality: user.locality,
      lat: user.lat,
      lng: user.lng,
      radiusKm: user.radiusKm,
      mode: (USER_MODES as readonly string[]).includes(user.mode) ? (user.mode as UserMode) : "BOTH",
      skills: user.skills.map((s) => ({
        skillId: s.skillId,
        level: s.level,
        ratePerHour: s.ratePerHour,
        yearsExp: s.yearsExp,
        description: s.description,
      })),
      availability: slotsToBlocks(user.availability),
    },
  };
}
