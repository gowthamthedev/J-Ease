import type { Category, UserMode } from "../../src/lib/constants";

export const FIRST_NAMES = [
  "Aarthi", "Abinaya", "Akash", "Anand", "Anbu", "Arun", "Aswin", "Bharath", "Deepika", "Dhanush",
  "Dinesh", "Divya", "Elango", "Gayathri", "Gokul", "Hari", "Harini", "Indhu", "Ilakkiya", "Jagan",
  "Janani", "Jeeva", "Kalai", "Kamal", "Kanimozhi", "Karthik", "Kavin", "Keerthana", "Kiruba", "Lavanya",
  "Logesh", "Madhan", "Mahalakshmi", "Manoj", "Meenakshi", "Mohan", "Muthu", "Nandha", "Naveen", "Nila",
  "Nithish", "Pavithra", "Prabhu", "Pradeep", "Preethi", "Ragavi", "Rajesh", "Ramya", "Ranjith", "Revathy",
  "Sabari", "Sakthi", "Sandhya", "Santhosh", "Saranya", "Selvi", "Senthil", "Shalini", "Shankar", "Sivaraman",
  "Sneha", "Subha", "Surya", "Swathi", "Tamilselvi", "Thamizh", "Thenmozhi", "Uma", "Vasanth", "Vel",
  "Vetri", "Vidhya", "Vignesh", "Vimal", "Yazhini", "Yogesh", "Zainab", "Imran", "Ayesha", "Joseph",
  "Mary", "Antony", "Christina", "Farook", "Salma", "Ravi", "Kumaran", "Malathi", "Bala", "Priyanka",
];

export const LAST_NAMES = [
  "Ramasamy", "Subramanian", "Krishnan", "Murugan", "Natarajan", "Venkatesan", "Pandian", "Raja", "Selvaraj", "Shanmugam",
  "Arumugam", "Govindan", "Palanisamy", "Annamalai", "Chinnasamy", "Rajendran", "Periyasamy", "Kandasamy", "Velusamy", "Duraisamy",
  "Ilangovan", "Kathiresan", "Mani", "Saravanan", "Thangaraj", "Paramasivam", "Rahman", "Fernando", "Xavier", "Basha",
];

export const COLLEGES = [
  "PSG Tech", "CIT", "Anna University", "Madras Christian College", "Loyola College", "Madurai Kamaraj University",
  "NIT Trichy", "Amrita", "KCT", "SRM", "VIT Vellore", "Thiagarajar College", "Bharathiar University", "Sri Krishna College",
  "PSG Arts", "Stella Maris", "Bishop Heber College", "Kongu Engineering College", "Sona College", "Presidency College",
];

/** Per category: how people describe themselves, where they work, and what they charge. */
export type CategoryProfile = {
  headlines: string[];
  descriptions: string[];
  bios: string[];
  rate: [number, number];
  mode: UserMode;
  /** Who usually offers this: students vs working professionals/tradespeople. */
  studentShare: number;
  freeShare?: number;
};

export const CATEGORY_PROFILES: Record<Category, CategoryProfile> = {
  Academics: {
    headlines: ["{college} · {degree}, final year", "School teacher · {years} years", "Home tutor for classes 6–12", "Retired lecturer"],
    descriptions: ["{skill} for school and college students, step by step with lots of practice.", "Exam-focused {skill} sessions with past papers and doubt clearing.", "Patient {skill} tuition for students who find it hard."],
    bios: ["I enjoy making tough topics feel simple.", "Most of my students come through word of mouth around {area}.", "I keep sessions small so every doubt gets answered."],
    rate: [150, 600], mode: "BOTH", studentShare: 0.5, freeShare: 0.08,
  },
  Music: {
    headlines: ["Music teacher · {years} years", "{college} · plays in the college band", "Session musician", "Trained under a guru for {years} years"],
    descriptions: ["{skill} lessons from basics to your first full piece.", "{skill} for beginners and hobbyists, at your pace.", "Grade-exam and performance coaching in {skill}."],
    bios: ["Music has been my life since I was eight.", "I teach in {area} and online on weekends.", "I love seeing students play their first song."],
    rate: [250, 700], mode: "BOTH", studentShare: 0.3,
  },
  Creative: {
    headlines: ["Freelance designer", "{college} · media student", "Creative at a local agency", "Content creator"],
    descriptions: ["{skill} for small businesses, events and personal projects.", "Quick-turnaround {skill} with two rounds of changes included.", "I also teach {skill} basics if you want to learn."],
    bios: ["I've worked with shops, startups and college clubs.", "Based in {area}; happy to meet or work online.", "Clean, simple work that fits your brand."],
    rate: [300, 1200], mode: "BOTH", studentShare: 0.45,
  },
  Home: {
    headlines: ["{skill} specialist · {years} years", "Licensed technician", "Home repair expert", "Runs a small repair shop in {area}"],
    descriptions: ["{skill} for homes and shops, with my own tools.", "Same-day {skill} visits for urgent jobs.", "Neat, honest {skill} work with clear pricing before I start."],
    bios: ["I've been fixing homes around {area} for years.", "On-time and tidy: I clean up after the job.", "Call me for small jobs too; no job is too small."],
    rate: [300, 800], mode: "IN_PERSON", studentShare: 0.05,
  },
  "Tech Help": {
    headlines: ["Computer technician", "{college} · {degree}", "IT support professional", "Runs a mobile service centre"],
    descriptions: ["{skill} at your place or mine, explained in plain words.", "Quick {skill} with tips so it doesn't happen again.", "Patient {skill} help, especially for first-timers and elders."],
    bios: ["Neighbours call me whenever their gadgets act up.", "I fix it and explain what went wrong.", "Available evenings and weekends around {area}."],
    rate: [200, 600], mode: "BOTH", studentShare: 0.4,
  },
  Lifestyle: {
    headlines: ["Home chef", "Certified instructor · {years} years", "Homemaker with a passion for {skill}", "Runs weekend workshops"],
    descriptions: ["Friendly {skill} sessions at home or in small groups.", "{skill} for beginners with practical, everyday tips.", "Weekend {skill} classes; bring a friend."],
    bios: ["I love sharing what I've learned over the years.", "Classes happen at my home in {area}.", "Small batches so everyone gets attention."],
    rate: [200, 600], mode: "IN_PERSON", studentShare: 0.1,
  },
  Languages: {
    headlines: ["Language trainer · {years} years", "{college} · {degree}", "Certified tutor", "Translator and teacher"],
    descriptions: ["Conversational {skill} with real-life practice.", "{skill} exam preparation and everyday speaking.", "{skill} for kids and adults, online or in person."],
    bios: ["Speaking confidently is the goal of every class.", "I mix grammar with lots of talking.", "I teach online across Tamil Nadu."],
    rate: [200, 600], mode: "BOTH", studentShare: 0.35, freeShare: 0.12,
  },
  Career: {
    headlines: ["HR professional · {years} years", "Placement trainer", "Senior engineer who mentors juniors", "{college} alumni mentor"],
    descriptions: ["{skill} with honest, specific feedback.", "{skill} sessions that mirror real placement rounds.", "One-to-one {skill} for freshers and career switchers."],
    bios: ["I've sat on the other side of hundreds of interviews.", "I help freshers from {area} land their first job.", "Practical advice, no jargon."],
    rate: [0, 700], mode: "BOTH", studentShare: 0.15, freeShare: 0.2,
  },
  "Software & Data": {
    headlines: ["Software engineer at a product company", "{college} · {degree}", "Freelance developer", "Data analyst · {years} years"],
    descriptions: ["{skill} mentoring with hands-on projects.", "Build something real while learning {skill}.", "{skill} help for college projects and interviews."],
    bios: ["I enjoy teaching what I use at work every day.", "Weekends are for mentoring students.", "I explain concepts with small, working examples."],
    rate: [300, 1200], mode: "BOTH", studentShare: 0.4,
  },
  "Health & Care": {
    headlines: ["Registered professional · {years} years", "Hospital staff, free on weekends", "Certified caregiver", "Healthcare trainer"],
    descriptions: ["{skill} at home with care and patience.", "Professional {skill}; I explain every step to the family.", "{skill} sessions tailored to your needs."],
    bios: ["Caring for people is why I chose this work.", "I visit homes around {area}.", "Families trust me with their elders."],
    rate: [400, 1200], mode: "IN_PERSON", studentShare: 0.05,
  },
  "Beauty & Grooming": {
    headlines: ["Makeup artist · {years} years", "Salon professional", "Bridal specialist", "Freelance stylist"],
    descriptions: ["{skill} for weddings, functions and photo shoots.", "Home-visit {skill} with hygienic products.", "{skill} with a trial session before the big day."],
    bios: ["I love making people feel confident.", "I travel to homes and halls around {area}.", "Booked mostly through happy brides' families."],
    rate: [400, 2500], mode: "IN_PERSON", studentShare: 0.1,
  },
  "Sports & Fitness": {
    headlines: ["Coach · {years} years", "State-level player", "{college} · sports quota", "Certified trainer"],
    descriptions: ["{skill} coaching for kids and adults.", "Weekend {skill} sessions focused on basics and fitness.", "{skill} training plans you can follow on your own."],
    bios: ["Sport taught me discipline; I love passing it on.", "Morning sessions in parks around {area}.", "Fun first, results follow."],
    rate: [200, 800], mode: "IN_PERSON", studentShare: 0.35,
  },
  Vehicles: {
    headlines: ["Mechanic · {years} years", "Runs a two-wheeler workshop", "Certified driving instructor", "Auto electrician"],
    descriptions: ["{skill} at your doorstep or at my workshop.", "Honest {skill} with genuine spares.", "{skill} with clear pricing and quick turnaround."],
    bios: ["Vehicles have been my trade since I was young.", "My workshop is near {area}.", "I'll tell you what's really needed, nothing extra."],
    rate: [250, 900], mode: "IN_PERSON", studentShare: 0.05,
  },
  "Events & Celebrations": {
    headlines: ["Event professional · {years} years", "Runs a decoration business", "Caterer for 200+ functions", "Freelance event crew"],
    descriptions: ["{skill} for birthdays, housewarmings and weddings.", "End-to-end {skill} that fits your budget.", "{skill} with a quick plan and quote within a day."],
    bios: ["Every function should feel special and stress-free.", "We cover halls and homes around {area}.", "Big or small, we treat every event the same."],
    rate: [800, 3000], mode: "IN_PERSON", studentShare: 0.15,
  },
  "Pets & Animals": {
    headlines: ["Pet lover and trainer", "Certified groomer", "Vet assistant", "{college} · zoology student"],
    descriptions: ["Gentle {skill} with positive methods.", "{skill} at your home so pets stay calm.", "Reliable {skill}; photo updates every visit."],
    bios: ["I've grown up around dogs, cats and cows.", "Serving pet families around {area}.", "Patience is the secret with animals."],
    rate: [200, 700], mode: "IN_PERSON", studentShare: 0.3,
  },
  "Farming & Garden": {
    headlines: ["Farmer · {years} years", "Gardener", "Agri graduate", "Organic grower"],
    descriptions: ["Practical {skill} that works in our climate.", "{skill} set-up and guidance for homes and small farms.", "Low-cost {skill} using local materials."],
    bios: ["Growing food is something everyone can learn.", "I help families around {area} start small.", "Natural methods, no shortcuts."],
    rate: [200, 600], mode: "IN_PERSON", studentShare: 0.1,
  },
  "Business & Finance": {
    headlines: ["Accountant · {years} years", "Chartered accountant (articleship)", "Small-business consultant", "{college} · B.Com"],
    descriptions: ["{skill} for individuals and small shops, done right and on time.", "Clear, affordable {skill} with reminders before deadlines.", "{skill} explained simply so you understand your numbers."],
    bios: ["Shopkeepers and freelancers are most of my clients.", "Based in {area}; documents can be shared online.", "No jargon, just clear answers."],
    rate: [400, 1500], mode: "BOTH", studentShare: 0.2,
  },
  "Legal & Paperwork": {
    headlines: ["Advocate · {years} years", "Document assistant", "Paralegal", "Runs an e-seva help centre"],
    descriptions: ["{skill}: I tell you exactly which documents you need.", "Step-by-step {skill} so nothing gets rejected.", "{skill} with follow-up until it's done."],
    bios: ["Paperwork shouldn't be scary.", "Helping families around {area} with forms and documents.", "I explain every step before we submit."],
    rate: [300, 1500], mode: "BOTH", studentShare: 0.1,
  },
  "Cleaning & Moving": {
    headlines: ["Cleaning crew lead", "Runs a small cleaning service", "Packers and movers team", "Pest control technician"],
    descriptions: ["Thorough {skill} with our own equipment.", "{skill} on your schedule, including weekends.", "Safe, reliable {skill} with a before/after check."],
    bios: ["We leave every place spotless.", "Covering homes and offices around {area}.", "Trained team, fair prices."],
    rate: [300, 900], mode: "IN_PERSON", studentShare: 0.05,
  },
  "Writing & Translation": {
    headlines: ["Freelance writer", "{college} · English literature", "Translator · {years} years", "Editor"],
    descriptions: ["{skill} that sounds natural and fits your audience.", "Fast, accurate {skill} with one free revision.", "{skill} for students, shops and startups."],
    bios: ["Words are my favourite tool.", "I work online for clients across Tamil Nadu.", "Clear writing makes everything easier."],
    rate: [200, 800], mode: "ONLINE", studentShare: 0.45,
  },
  "Arts & Crafts": {
    headlines: ["Artist · {years} years", "Craft teacher", "{college} · fine arts", "Runs weekend art classes"],
    descriptions: ["{skill} classes for kids and adults.", "Learn {skill} from scratch; materials provided.", "Custom {skill} pieces for gifts and homes."],
    bios: ["Art helps me slow down; I want to share that.", "Classes at my studio in {area}.", "Everyone can learn to make something beautiful."],
    rate: [200, 700], mode: "BOTH", studentShare: 0.35,
  },
  Dance: {
    headlines: ["Dance teacher · {years} years", "Choreographer", "{college} · dance team captain", "Trained classical dancer"],
    descriptions: ["{skill} classes with a performance at the end of every term.", "{skill} for beginners: no experience needed.", "{skill} choreography for events and functions."],
    bios: ["Dance is joy; I want everyone to feel it.", "Classes in {area} and at schools nearby.", "I adapt every routine to the dancers."],
    rate: [250, 1000], mode: "IN_PERSON", studentShare: 0.35,
  },
  "Kids & Family": {
    headlines: ["Mother of two, trained teacher", "Early-learning educator", "{college} · education student", "Experienced nanny"],
    descriptions: ["Caring, playful {skill} for young children.", "{skill} with simple activities parents can continue at home.", "Trustworthy {skill}; references available."],
    bios: ["Kids learn best when they're having fun.", "Families around {area} have known me for years.", "Safety and patience come first."],
    rate: [150, 400], mode: "IN_PERSON", studentShare: 0.3, freeShare: 0.05,
  },
};

export const DEGREES = ["B.E. CSE", "B.Tech IT", "B.Sc Maths", "B.Com", "BBA", "B.A. English", "M.Sc Physics", "B.E. ECE", "MBA", "B.Sc Nursing"];

export const REVIEW_COMMENTS: Record<number, string[]> = {
  5: [
    "Excellent work. Explained everything clearly. Will book again.",
    "Very professional and right on time. Highly recommend.",
    "Patient, skilled and friendly. Exactly what we needed.",
    "Went beyond what we asked. Great value.",
    "Super helpful and easy to coordinate with.",
    "Our whole family was happy with the result.",
  ],
  4: [
    "Good job overall, came a little late.",
    "Knows the work well. Could communicate updates faster.",
    "Solid service at a fair price.",
    "Helpful and polite; would book again.",
  ],
  3: ["Okay. Got the job done but took longer than expected.", "Average experience; quality was fine."],
};

export const SEEKER_REPLIES = ["Clear about what they needed and easy to work with.", "Friendly and paid on time.", "Great to work with, would help again."];

export const OPEN_REQUEST_TEMPLATES = [
  "Need help with {skill} this week",
  "Looking for someone for {skill}",
  "{skill} needed near {area}",
  "Urgent: {skill}",
  "{skill} for my family",
  "Weekend {skill} help",
];

/** People who mostly book help (no skills listed). */
export const MEMBER_HEADLINES = [
  "{college} student", "Works at an IT company", "Homemaker", "Runs a provision store", "Retired bank officer", "Small business owner",
  "Parent of two", "Government employee", "Nurse at a private hospital", "Auto driver", "Textile exporter", "College lecturer",
  "Software tester", "Final-year {degree} student", "Works night shifts at a BPO", "New to {area}", "Bakery owner", "School teacher",
];

export const MEMBER_BIOS = [
  "Usually looking for reliable people for small jobs around the house.",
  "I book tutors for my kids and the odd repair now and then.",
  "Moved here recently and still finding good local help.",
  "Busy weekdays, so I prefer weekend appointments.",
  "Happy to pay fairly for good, on-time work.",
  "I like trying new hobbies. Currently learning something new every few months.",
  "Prefer people who explain what they're doing.",
  "Mostly need help with gadgets and paperwork.",
];
