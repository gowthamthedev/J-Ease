import type { Category } from "../../src/lib/constants";

export type SkillSeed = { slug: string; name: string; category: Category; synonyms: string[] };

export const SKILLS: SkillSeed[] = [
  { slug: "mathematics", name: "Mathematics", category: "Academics", synonyms: ["maths", "math", "calculus", "algebra", "trigonometry", "jee maths"] },
  { slug: "physics", name: "Physics", category: "Academics", synonyms: ["mechanics", "neet physics", "jee physics"] },
  { slug: "chemistry", name: "Chemistry", category: "Academics", synonyms: ["organic chemistry", "chem"] },
  { slug: "python", name: "Python", category: "Academics", synonyms: ["python programming", "coding", "programming", "pandas"] },
  { slug: "web-dev", name: "Web Development", category: "Academics", synonyms: ["html", "css", "javascript", "react", "website", "frontend"] },
  { slug: "dsa", name: "Data Structures & Algorithms", category: "Academics", synonyms: ["dsa", "leetcode", "competitive programming", "algorithms"] },

  { slug: "guitar", name: "Guitar", category: "Music", synonyms: ["acoustic guitar", "electric guitar", "chords", "strumming"] },
  { slug: "keyboard", name: "Keyboard", category: "Music", synonyms: ["piano", "synth", "keys"] },
  { slug: "carnatic-vocals", name: "Carnatic Vocals", category: "Music", synonyms: ["carnatic", "singing", "vocal", "classical music"] },
  { slug: "drums", name: "Drums", category: "Music", synonyms: ["percussion", "drum kit", "cajon"] },

  { slug: "graphic-design", name: "Graphic Design", category: "Creative", synonyms: ["logo", "poster", "canva", "photoshop", "branding"] },
  { slug: "ui-ux", name: "UI/UX Design", category: "Creative", synonyms: ["figma", "ux", "ui", "app design", "wireframe"] },
  { slug: "video-editing", name: "Video Editing", category: "Creative", synonyms: ["premiere", "reels", "youtube editing", "davinci"] },
  { slug: "photography", name: "Photography", category: "Creative", synonyms: ["photoshoot", "camera", "portraits", "event photos"] },

  { slug: "plumbing", name: "Plumbing", category: "Home", synonyms: ["plumber", "tap leak", "pipe", "bathroom fitting"] },
  { slug: "electrical", name: "Electrical Repair", category: "Home", synonyms: ["electrician", "wiring", "fan repair", "switch board"] },
  { slug: "carpentry", name: "Carpentry", category: "Home", synonyms: ["carpenter", "furniture repair", "woodwork"] },
  { slug: "ac-service", name: "AC Service", category: "Home", synonyms: ["air conditioner", "ac repair", "ac cleaning"] },

  { slug: "laptop-repair", name: "Laptop Repair", category: "Tech Help", synonyms: ["computer repair", "windows install", "laptop slow"] },
  { slug: "phone-repair", name: "Phone Repair", category: "Tech Help", synonyms: ["mobile repair", "screen replacement", "battery"] },
  { slug: "pc-setup", name: "PC & Wi-Fi Setup", category: "Tech Help", synonyms: ["wifi", "router", "printer setup", "pc build"] },

  { slug: "yoga", name: "Yoga", category: "Lifestyle", synonyms: ["asanas", "meditation", "pranayama"] },
  { slug: "fitness", name: "Fitness Training", category: "Lifestyle", synonyms: ["gym", "workout", "personal trainer", "weight loss"] },
  { slug: "cooking", name: "Cooking", category: "Lifestyle", synonyms: ["baking", "recipes", "chettinad", "cooking class"] },
  { slug: "tailoring", name: "Tailoring", category: "Lifestyle", synonyms: ["stitching", "blouse", "alteration", "sewing"] },
  { slug: "mehendi", name: "Mehendi", category: "Lifestyle", synonyms: ["henna", "bridal mehendi"] },

  { slug: "spoken-english", name: "Spoken English", category: "Languages", synonyms: ["english speaking", "communication", "ielts speaking"] },
  { slug: "hindi", name: "Hindi", category: "Languages", synonyms: ["hindi tuition", "hindi speaking"] },
  { slug: "german", name: "German", category: "Languages", synonyms: ["deutsch", "goethe", "a1 german"] },
  { slug: "tamil", name: "Tamil", category: "Languages", synonyms: ["tamil reading", "tamil writing", "learn tamil"] },

  { slug: "resume-review", name: "Resume Review", category: "Career", synonyms: ["cv", "resume", "linkedin profile"] },
  { slug: "interview-prep", name: "Interview Prep", category: "Career", synonyms: ["mock interview", "placement prep", "hr interview"] },
];
