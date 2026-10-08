import type { UserMode } from "../../src/lib/constants";

export type UserSkillSeed = {
  slug: string;
  level: number;
  rate: number;
  years: number;
  description: string;
  quizPassed?: boolean;
};

export type UserSeed = {
  key: string;
  name: string;
  locality: string;
  headline: string;
  bio: string;
  radiusKm: number;
  mode: UserMode;
  skills: UserSkillSeed[];
  /** Availability grid keys, e.g. "6:morning" = Saturday 7am–12pm. */
  availability: string[];
  /** Star ratings this person has received as a provider. */
  ratings?: number[];
  /** Jobs accepted but not completed (lowers completion rate). */
  dropped?: number;
};

/** Builds a ratings list from counts of 5, 4, 3 and 2 star reviews. */
const stars = (five: number, four = 0, three = 0, two = 0) => [
  ...Array(five).fill(5),
  ...Array(four).fill(4),
  ...Array(three).fill(3),
  ...Array(two).fill(2),
];

const days = (list: number[], block: "morning" | "afternoon" | "evening") => list.map((d) => `${d}:${block}`);
const WEEKDAYS = [1, 2, 3, 4, 5];
const MON_SAT = [1, 2, 3, 4, 5, 6];
const ALL_WEEK = [0, 1, 2, 3, 4, 5, 6];

export const DEMO_PASSWORD = "demo123";
export const emailFor = (key: string) => `${key}@jease.test`;

export const USERS: UserSeed[] = [
  // Demo personas
  {
    key: "priya",
    name: "Priya Ramesh",
    locality: "Peelamedu",
    headline: "PSG Tech · CSE, third year",
    bio: "Hostel-to-home commuter who keeps signing up for things. Currently trying to learn guitar before the college culturals.",
    radiusKm: 6,
    mode: "BOTH",
    skills: [],
    availability: [...days([6, 0], "morning"), ...days(WEEKDAYS, "evening")],
  },
  {
    key: "arjun",
    name: "Arjun Mohan",
    locality: "Hope College",
    headline: "Guitarist · ECE graduate from CIT",
    bio: "Played lead in a college band for four years. I teach beginners to play their first full song within a month, using songs they actually like.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "guitar", level: 4, rate: 250, years: 6, quizPassed: true, description: "Acoustic and electric. Chords, strumming patterns, Tamil film songs and basic fingerstyle." },
      { slug: "python", level: 3, rate: 200, years: 2, description: "Python basics for first-years: loops, functions, files and small projects." },
      { slug: "photography", level: 3, rate: 300, years: 2, description: "Portraits and event coverage with natural light. Can help you learn manual mode." },
    ],
    availability: [...days([6, 0], "morning"), ...days([1, 3, 5], "evening")],
    ratings: stars(17, 4),
  },
  {
    key: "karthik",
    name: "Karthik Sundaram",
    locality: "Saibaba Colony",
    headline: "Music teacher · 9 years of classes",
    bio: "Run a small music room at home. Trinity grade exam prep for guitar and keyboard, plus relaxed hobby classes for adults.",
    radiusKm: 10,
    mode: "IN_PERSON",
    skills: [
      { slug: "guitar", level: 5, rate: 400, years: 9, description: "Grade exam preparation, theory, and classical technique." },
      { slug: "keyboard", level: 4, rate: 350, years: 7, description: "Keyboard for kids and adults, notation reading included." },
    ],
    availability: [...days([6], "morning"), ...days([6], "afternoon"), ...days([2, 4], "evening")],
    ratings: stars(8, 3, 1),
  },
  {
    key: "rohan",
    name: "Rohan Pillai",
    locality: "Vadavalli",
    headline: "Session guitarist",
    bio: "Record guitar parts for local indie artists. Just started taking students.",
    radiusKm: 15,
    mode: "BOTH",
    skills: [{ slug: "guitar", level: 5, rate: 350, years: 10, description: "Lead guitar, improvisation and recording techniques." }],
    availability: [...days([6], "morning"), ...days([0], "afternoon")],
    ratings: stars(1),
  },
  {
    key: "divya",
    name: "Divya Narayanan",
    locality: "Peelamedu",
    headline: "Amrita · B.Sc Music",
    bio: "Carnatic vocalist who also plays guitar for fun. Free after college on weekdays.",
    radiusKm: 6,
    mode: "IN_PERSON",
    skills: [
      { slug: "guitar", level: 3, rate: 200, years: 3, description: "Beginner chords and simple songs." },
      { slug: "carnatic-vocals", level: 4, rate: 250, years: 12, description: "Varnams, kritis and voice culture for beginners." },
    ],
    availability: days(WEEKDAYS, "evening"),
    ratings: stars(3, 3),
  },
  {
    key: "meena",
    name: "Meena Krishnan",
    locality: "Ganapathy",
    headline: "Boutique tailor · 15 years",
    bio: "Blouses, salwar sets and quick alterations from my home boutique. Bridal mehendi on weekends by appointment.",
    radiusKm: 7,
    mode: "IN_PERSON",
    skills: [
      { slug: "tailoring", level: 5, rate: 300, years: 15, description: "Designer blouses, alterations and kids' wear." },
      { slug: "mehendi", level: 4, rate: 500, years: 8, description: "Arabic and traditional bridal designs." },
    ],
    availability: days(MON_SAT, "afternoon"),
    ratings: stars(13, 4, 1),
  },

  // Providers
  {
    key: "lakshmi",
    name: "Lakshmi Venkat",
    locality: "RS Puram",
    headline: "HR manager at a textile group",
    bio: "I've read thousands of fresher resumes. Happy to tell you honestly what makes recruiters stop scrolling.",
    radiusKm: 10,
    mode: "BOTH",
    skills: [
      { slug: "resume-review", level: 5, rate: 0, years: 14, description: "Line-by-line resume and LinkedIn feedback. Free for students." },
      { slug: "interview-prep", level: 5, rate: 300, years: 14, description: "Mock HR rounds with written feedback." },
    ],
    availability: [...days([6, 0], "morning"), ...days([3], "evening")],
    ratings: stars(12, 2),
  },
  {
    key: "vignesh",
    name: "Vignesh Raja",
    locality: "Saravanampatti",
    headline: "Full-stack developer at a SaaS startup",
    bio: "Build products in React and Node all day. I like helping students ship their first real project.",
    radiusKm: 10,
    mode: "BOTH",
    skills: [
      { slug: "web-dev", level: 5, rate: 500, years: 6, description: "HTML/CSS to React and deploying your project." },
      { slug: "dsa", level: 4, rate: 400, years: 5, description: "Placement-focused problem solving, arrays to graphs." },
      { slug: "python", level: 4, rate: 400, years: 6, quizPassed: true, description: "Python for scripting, automation and data handling." },
    ],
    availability: [...days([6, 0], "afternoon"), ...days([2, 4], "evening")],
    ratings: stars(12, 4),
  },
  {
    key: "sneha",
    name: "Sneha Iyer",
    locality: "Race Course",
    headline: "Retired maths teacher · 30 years",
    bio: "Taught higher secondary maths for three decades. Patient with students who think they are 'bad at maths'.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "mathematics", level: 5, rate: 350, years: 30, quizPassed: true, description: "Class 9 to 12, board and JEE foundation." },
      { slug: "physics", level: 3, rate: 300, years: 10, description: "Class 9 and 10 physics basics." },
    ],
    availability: [...days(ALL_WEEK, "morning"), ...days(WEEKDAYS, "afternoon")],
    ratings: stars(21, 3, 1),
  },
  {
    key: "harish",
    name: "Harish Kumar",
    locality: "Singanallur",
    headline: "Licensed electrician",
    bio: "House wiring, fan and light fitting, inverter connections. I carry my own tools and spares.",
    radiusKm: 12,
    mode: "IN_PERSON",
    skills: [
      { slug: "electrical", level: 5, rate: 400, years: 16, description: "Wiring faults, switchboards, fans, lights and inverters." },
      { slug: "ac-service", level: 4, rate: 450, years: 8, description: "Split AC cleaning and gas top-up checks." },
    ],
    availability: [...days(MON_SAT, "morning"), ...days(MON_SAT, "afternoon")],
    ratings: stars(24, 5, 1),
  },
  {
    key: "murugan",
    name: "Murugan Selvam",
    locality: "Town Hall",
    headline: "Plumber · 20 years",
    bio: "Leaks, blocked drains, new bathroom fittings. Same-day visits around Town Hall and Ukkadam.",
    radiusKm: 9,
    mode: "IN_PERSON",
    skills: [
      { slug: "plumbing", level: 5, rate: 350, years: 20, description: "Leak repair, motor and tank connections, sanitary fittings." },
      { slug: "carpentry", level: 3, rate: 300, years: 6, description: "Small door and cupboard fixes." },
    ],
    availability: [...days(MON_SAT, "morning"), ...days(MON_SAT, "afternoon")],
    ratings: stars(16, 5, 1),
  },
  {
    key: "anitha",
    name: "Anitha Joseph",
    locality: "Podanur",
    headline: "Yoga instructor · RYT 200",
    bio: "Gentle morning yoga for beginners, back-pain relief routines and breathing practice.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "yoga", level: 5, rate: 300, years: 9, description: "Hatha basics, flexibility and pranayama." },
      { slug: "fitness", level: 3, rate: 300, years: 3, description: "Home workouts without equipment." },
    ],
    availability: days(ALL_WEEK, "morning"),
    ratings: stars(15, 4),
  },
  {
    key: "farhan",
    name: "Farhan Ali",
    locality: "Gandhipuram",
    headline: "Phone & laptop technician",
    bio: "Screen and battery replacements, slow laptops, data recovery. Most fixes done the same day.",
    radiusKm: 8,
    mode: "IN_PERSON",
    skills: [
      { slug: "phone-repair", level: 5, rate: 300, years: 11, description: "Screens, batteries, charging ports, water damage checks." },
      { slug: "laptop-repair", level: 4, rate: 350, years: 9, description: "OS reinstall, SSD upgrades, keyboard replacement." },
    ],
    availability: [...days(MON_SAT, "afternoon"), ...days(MON_SAT, "evening")],
    ratings: stars(20, 6, 1),
  },
  {
    key: "nithya",
    name: "Nithya Balan",
    locality: "Saibaba Colony",
    headline: "UI designer at a design agency",
    bio: "Design apps and brand identities for clients. I review portfolios and teach Figma from zero.",
    radiusKm: 10,
    mode: "BOTH",
    skills: [
      { slug: "ui-ux", level: 4, rate: 450, years: 5, description: "Figma, wireframes, usability basics and portfolio reviews." },
      { slug: "graphic-design", level: 5, rate: 400, years: 7, description: "Logos, posters and social media kits." },
    ],
    availability: [...days([6, 0], "afternoon"), ...days([1, 3], "evening")],
    ratings: stars(9, 2),
  },
  {
    key: "sanjay",
    name: "Sanjay Prakash",
    locality: "Peelamedu",
    headline: "KCT · Mechanical, edits for YouTubers",
    bio: "Edit long-form videos and reels for three creators. Also shoot portraits on weekends.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "video-editing", level: 4, rate: 250, years: 3, description: "Premiere Pro and DaVinci: cuts, captions, colour." },
      { slug: "photography", level: 4, rate: 350, years: 4, quizPassed: true, description: "Portraits, product shots and college events." },
    ],
    availability: [...days([6, 0], "afternoon"), ...days([2, 4], "evening")],
    ratings: stars(7, 2),
  },
  {
    key: "kavya",
    name: "Kavya Raghavan",
    locality: "Ganapathy",
    headline: "Goethe B2 certified · language tutor",
    bio: "Learned German for a master's abroad. Now I help others clear A1 and A2 and speak with confidence.",
    radiusKm: 8,
    mode: "ONLINE",
    skills: [
      { slug: "german", level: 4, rate: 400, years: 4, description: "A1/A2 exam prep and conversation practice." },
      { slug: "spoken-english", level: 4, rate: 250, years: 5, description: "Everyday fluency and interview English." },
    ],
    availability: [...days(WEEKDAYS, "evening"), ...days([6], "morning")],
    ratings: stars(6, 2),
  },
  {
    key: "deepa",
    name: "Deepa Subramaniam",
    locality: "Kuniyamuthur",
    headline: "Home chef · Chettinad specialist",
    bio: "Weekend cooking classes in my kitchen. Hostel students welcome. We cook five dishes and you take them home.",
    radiusKm: 10,
    mode: "IN_PERSON",
    skills: [{ slug: "cooking", level: 5, rate: 300, years: 18, description: "Chettinad gravies, millet recipes and quick hostel meals." }],
    availability: [...days([6, 0], "morning"), ...days([6, 0], "afternoon")],
    ratings: stars(11, 2),
  },
  {
    key: "gokul",
    name: "Gokul Anand",
    locality: "Thudiyalur",
    headline: "PSG Tech · EEE, robotics club",
    bio: "Tutoring juniors in physics and maths since second year. Also set up Wi-Fi and printers for neighbours.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "physics", level: 4, rate: 200, years: 3, description: "Class 11 and 12 physics with lots of solved problems." },
      { slug: "mathematics", level: 4, rate: 200, years: 3, description: "Calculus and coordinate geometry." },
      { slug: "pc-setup", level: 3, rate: 150, years: 2, description: "Router configuration, printers and new PC setup." },
    ],
    availability: [...days(WEEKDAYS, "evening"), ...days([0], "afternoon")],
    ratings: stars(3, 1),
  },
  {
    key: "swetha",
    name: "Swetha Menon",
    locality: "Hope College",
    headline: "Amrita · CSE, final year",
    bio: "Placed through campus last month. Want to help juniors with DSA the way seniors helped me.",
    radiusKm: 6,
    mode: "BOTH",
    skills: [
      { slug: "dsa", level: 4, rate: 250, years: 3, description: "Placement-pattern problems, mock coding rounds." },
      { slug: "python", level: 4, rate: 200, years: 3, description: "Python for DSA and college labs." },
    ],
    availability: [...days([6, 0], "afternoon"), ...days([1, 2], "evening")],
    ratings: stars(2),
  },
  {
    key: "ravi",
    name: "Ravi Shankar",
    locality: "Vadavalli",
    headline: "Drummer & music producer",
    bio: "Home studio near Bharathiar University. Drum lessons and beat-making basics.",
    radiusKm: 12,
    mode: "IN_PERSON",
    skills: [
      { slug: "drums", level: 5, rate: 400, years: 12, description: "Kit basics, rhythm reading and grooves." },
      { slug: "keyboard", level: 3, rate: 300, years: 5, description: "Chords and accompaniment." },
    ],
    availability: [...days([6, 0], "afternoon"), ...days([6, 0], "evening")],
    ratings: stars(5, 2),
  },
  {
    key: "fathima",
    name: "Fathima Begum",
    locality: "Town Hall",
    headline: "Hindi teacher · Dakshin Bharat Hindi Prachar Sabha",
    bio: "Prepare students for Prathmic to Praveen exams. Also teach Tamil reading to kids of families new to Kovai.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "hindi", level: 5, rate: 200, years: 15, description: "Sabha exam prep and spoken Hindi." },
      { slug: "tamil", level: 4, rate: 200, years: 10, description: "Reading and writing Tamil for beginners." },
    ],
    availability: [...days(WEEKDAYS, "afternoon"), ...days([6], "morning")],
    ratings: stars(8, 2),
  },
  {
    key: "balaji",
    name: "Balaji Natarajan",
    locality: "Race Course",
    headline: "Carpenter & furniture restorer",
    bio: "Restore old teak furniture and build custom shelves. Visits in the mornings.",
    radiusKm: 10,
    mode: "IN_PERSON",
    skills: [{ slug: "carpentry", level: 5, rate: 400, years: 22, description: "Custom shelves, polishing and furniture repair." }],
    availability: days(MON_SAT, "morning"),
    ratings: stars(8, 3, 1),
    dropped: 3,
  },
  {
    key: "aishwarya",
    name: "Aishwarya Ravi",
    locality: "RS Puram",
    headline: "Fitness coach · ACE certified",
    bio: "Strength training plans for beginners and women returning to fitness after a break.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [
      { slug: "fitness", level: 5, rate: 450, years: 6, description: "Strength, mobility and simple diet guidance." },
      { slug: "yoga", level: 3, rate: 250, years: 3, description: "Stretching and recovery sessions." },
    ],
    availability: [...days(ALL_WEEK, "morning"), ...days(WEEKDAYS, "evening")],
    ratings: stars(7, 2),
  },
  {
    key: "tharun",
    name: "Tharun Krishna",
    locality: "Saravanampatti",
    headline: "CIT · IT, student mentor",
    bio: "Helping first-years build their first website. Also run free English speaking circles on Sundays.",
    radiusKm: 6,
    mode: "BOTH",
    skills: [
      { slug: "web-dev", level: 3, rate: 150, years: 2, description: "HTML, CSS and your first portfolio site." },
      { slug: "spoken-english", level: 3, rate: 0, years: 2, description: "Free practice circles for confidence." },
    ],
    availability: [...days([0], "morning"), ...days([2, 4], "evening")],
    ratings: stars(2, 1),
  },
  {
    key: "revathi",
    name: "Revathi Shanmugam",
    locality: "Singanallur",
    headline: "Chemistry lecturer",
    bio: "Teach chemistry at an arts and science college. Organic reactions finally make sense after my sessions, students say.",
    radiusKm: 9,
    mode: "BOTH",
    skills: [
      { slug: "chemistry", level: 5, rate: 400, years: 12, description: "Class 11, 12 and NEET chemistry." },
      { slug: "mathematics", level: 3, rate: 300, years: 5, description: "Class 9 and 10 maths." },
    ],
    availability: [...days(WEEKDAYS, "evening"), ...days([6], "afternoon")],
    ratings: stars(12, 3),
  },
  {
    key: "joel",
    name: "Joel Fernandes",
    locality: "Gandhipuram",
    headline: "Wedding & portrait photographer",
    bio: "Shoot weddings and portraits across Tamil Nadu. Teach weekend photography basics to beginners.",
    radiusKm: 15,
    mode: "IN_PERSON",
    skills: [
      { slug: "photography", level: 5, rate: 600, years: 11, description: "Portraits, weddings and lighting workshops." },
      { slug: "video-editing", level: 4, rate: 500, years: 7, description: "Wedding films and highlight reels." },
    ],
    availability: [...days(WEEKDAYS, "afternoon"), ...days([1, 2], "evening")],
    ratings: stars(16, 4),
  },
  {
    key: "pooja",
    name: "Pooja Sekar",
    locality: "Saravanampatti",
    headline: "SNS College · B.Com",
    bio: "Mehendi for friends and family since school. Taking small bookings now.",
    radiusKm: 6,
    mode: "IN_PERSON",
    skills: [{ slug: "mehendi", level: 3, rate: 150, years: 4, description: "Simple Arabic designs for functions." }],
    availability: [...days([6, 0], "afternoon"), ...days([6, 0], "evening")],
    ratings: stars(1, 1),
  },

  // Mostly seekers
  {
    key: "nandhini",
    name: "Nandhini Prabhu",
    locality: "Saibaba Colony",
    headline: "IT professional and parent of two",
    bio: "Always looking for good tutors and reliable home repair help nearby.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [],
    availability: [...days([6, 0], "morning")],
  },
  {
    key: "senthil",
    name: "Senthil Kumar",
    locality: "Peelamedu",
    headline: "Runs a stationery shop near PSG",
    bio: "Need help with shop repairs and a simple website for my store.",
    radiusKm: 8,
    mode: "IN_PERSON",
    skills: [],
    availability: [...days(ALL_WEEK, "afternoon")],
  },
  {
    key: "hari",
    name: "Hariharan V",
    locality: "Ganapathy",
    headline: "PSG Tech · MBA, first year",
    bio: "Prepping for summer internship interviews. Also learning to cook so I stop living on canteen food.",
    radiusKm: 8,
    mode: "BOTH",
    skills: [],
    availability: [...days(WEEKDAYS, "evening")],
  },
];
