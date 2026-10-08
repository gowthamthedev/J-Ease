import { Briefcase, GraduationCap, Languages, Laptop, Music, Palette, Sprout, Wrench, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Academics: GraduationCap,
  Music: Music,
  Creative: Palette,
  Home: Wrench,
  "Tech Help": Laptop,
  Lifestyle: Sprout,
  Languages: Languages,
  Career: Briefcase,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? GraduationCap;
  return <Icon className={className} aria-hidden />;
}
