import { BadgeCheck, ShieldCheck, ThumbsUp, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { verificationTier } from "@/lib/verification";

const ICONS = {
  full: ShieldCheck,
  quiz: BadgeCheck,
  endorsed: ThumbsUp,
  "endorsed-once": ThumbsUp,
  self: UserRound,
};

export function VerificationBadge({ quizPassed, endorsements }: { quizPassed: boolean; endorsements: number }) {
  const tier = verificationTier(quizPassed, endorsements);
  const Icon = ICONS[tier.key];
  return (
    <Badge tone={tier.tone} icon={<Icon className="size-3.5" aria-hidden />}>
      {tier.label}
    </Badge>
  );
}
