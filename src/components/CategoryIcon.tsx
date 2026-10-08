import {
  Baby,
  Briefcase,
  Car,
  Code,
  Dumbbell,
  GraduationCap,
  HeartPulse,
  Landmark,
  Languages,
  Laptop,
  Music,
  Palette,
  PartyPopper,
  PawPrint,
  PenLine,
  Scale,
  Scissors,
  SprayCan,
  Sprout,
  Tractor,
  Brush,
  Wrench,
  Leaf,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/constants";

const ICONS: Record<Category, LucideIcon> = {
  Academics: GraduationCap,
  Music: Music,
  Creative: Palette,
  Home: Wrench,
  "Tech Help": Laptop,
  Lifestyle: Sprout,
  Languages: Languages,
  Career: Briefcase,
  "Software & Data": Code,
  "Health & Care": HeartPulse,
  "Beauty & Grooming": Scissors,
  "Sports & Fitness": Dumbbell,
  Vehicles: Car,
  "Events & Celebrations": PartyPopper,
  "Pets & Animals": PawPrint,
  "Farming & Garden": Tractor,
  "Business & Finance": Landmark,
  "Legal & Paperwork": Scale,
  "Cleaning & Moving": SprayCan,
  "Writing & Translation": PenLine,
  "Arts & Crafts": Brush,
  Dance: Leaf,
  "Kids & Family": Baby,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category as Category] ?? GraduationCap;
  return <Icon className={className} aria-hidden />;
}
