import type { Category } from "../../src/lib/constants";

export type SkillSeed = { slug: string; name: string; category: Category; synonyms: string[] };

const s = (slug: string, name: string, category: Category, synonyms: string[]): SkillSeed => ({ slug, name, category, synonyms });

/**
 * The skills catalog. The first 32 entries are the original set used by the laptop demo;
 * keep their slugs stable. Everything after them broadens coverage to most kinds of local help.
 */
export const SKILLS: SkillSeed[] = [
  // Original catalog
  s("mathematics", "Mathematics", "Academics", ["maths", "math", "calculus", "algebra", "trigonometry", "jee maths"]),
  s("physics", "Physics", "Academics", ["mechanics", "neet physics", "jee physics"]),
  s("chemistry", "Chemistry", "Academics", ["organic chemistry", "chem"]),
  s("python", "Python", "Academics", ["python programming", "coding", "programming", "pandas"]),
  s("web-dev", "Web Development", "Academics", ["html", "css", "javascript", "react", "website", "frontend"]),
  s("dsa", "Data Structures & Algorithms", "Academics", ["dsa", "leetcode", "competitive programming", "algorithms"]),
  s("guitar", "Guitar", "Music", ["acoustic guitar", "electric guitar", "chords", "strumming"]),
  s("keyboard", "Keyboard", "Music", ["piano", "synth", "keys"]),
  s("carnatic-vocals", "Carnatic Vocals", "Music", ["carnatic", "singing", "vocal", "classical music"]),
  s("drums", "Drums", "Music", ["percussion", "drum kit", "cajon"]),
  s("graphic-design", "Graphic Design", "Creative", ["logo", "poster", "canva", "photoshop", "branding"]),
  s("ui-ux", "UI/UX Design", "Creative", ["figma", "ux", "ui", "app design", "wireframe"]),
  s("video-editing", "Video Editing", "Creative", ["premiere", "reels", "youtube editing", "davinci"]),
  s("photography", "Photography", "Creative", ["photoshoot", "camera", "portraits", "event photos"]),
  s("plumbing", "Plumbing", "Home", ["plumber", "tap leak", "pipe", "bathroom fitting"]),
  s("electrical", "Electrical Repair", "Home", ["electrician", "wiring", "fan repair", "switch board"]),
  s("carpentry", "Carpentry", "Home", ["carpenter", "furniture repair", "woodwork"]),
  s("ac-service", "AC Service", "Home", ["air conditioner", "ac repair", "ac cleaning"]),
  s("laptop-repair", "Laptop Repair", "Tech Help", ["computer repair", "windows install", "laptop slow"]),
  s("phone-repair", "Phone Repair", "Tech Help", ["mobile repair", "screen replacement", "battery"]),
  s("pc-setup", "PC & Wi-Fi Setup", "Tech Help", ["wifi", "router", "printer setup", "pc build"]),
  s("yoga", "Yoga", "Lifestyle", ["asanas", "meditation", "pranayama"]),
  s("fitness", "Fitness Training", "Lifestyle", ["gym", "workout", "personal trainer", "weight loss"]),
  s("cooking", "Cooking", "Lifestyle", ["baking", "recipes", "chettinad", "cooking class"]),
  s("tailoring", "Tailoring", "Lifestyle", ["stitching", "blouse", "alteration", "sewing"]),
  s("mehendi", "Mehendi", "Lifestyle", ["henna", "bridal mehendi"]),
  s("spoken-english", "Spoken English", "Languages", ["english speaking", "communication", "ielts speaking"]),
  s("hindi", "Hindi", "Languages", ["hindi tuition", "hindi speaking"]),
  s("german", "German", "Languages", ["deutsch", "goethe", "a1 german"]),
  s("tamil", "Tamil", "Languages", ["tamil reading", "tamil writing", "learn tamil"]),
  s("resume-review", "Resume Review", "Career", ["cv", "resume", "linkedin profile"]),
  s("interview-prep", "Interview Prep", "Career", ["mock interview", "placement prep", "hr interview"]),

  // Academics
  s("biology", "Biology", "Academics", ["botany", "zoology", "neet biology"]),
  s("accountancy", "Accountancy", "Academics", ["commerce", "accounts", "class 12 accounts"]),
  s("economics", "Economics", "Academics", ["micro economics", "macro economics"]),
  s("computer-science-school", "Computer Science (School)", "Academics", ["cbse computer science", "class 11 cs", "c++ school"]),
  s("entrance-coaching", "NEET / JEE Coaching", "Academics", ["neet", "jee", "entrance exam", "competitive exams"]),
  s("abacus", "Abacus & Mental Maths", "Academics", ["abacus", "vedic maths", "mental arithmetic"]),

  // Music
  s("violin", "Violin", "Music", ["carnatic violin", "western violin"]),
  s("flute", "Flute", "Music", ["bamboo flute", "venu"]),
  s("veena", "Veena", "Music", ["saraswati veena"]),
  s("mridangam", "Mridangam", "Music", ["percussion carnatic", "thavil"]),
  s("western-vocals", "Western Vocals", "Music", ["singing lessons", "voice training", "karaoke"]),
  s("music-production", "Music Production", "Music", ["fl studio", "beat making", "mixing", "ableton"]),

  // Creative
  s("animation", "Animation", "Creative", ["2d animation", "motion graphics", "after effects"]),
  s("3d-modelling", "3D Modelling", "Creative", ["blender", "3d design", "rendering"]),
  s("social-media-content", "Social Media Content", "Creative", ["instagram posts", "reels ideas", "content creation"]),
  s("illustration", "Digital Illustration", "Creative", ["procreate", "digital art", "character design"]),

  // Home
  s("house-painting", "House Painting", "Home", ["painter", "wall painting", "texture paint"]),
  s("masonry", "Masonry & Tiling", "Home", ["mason", "tiles", "plastering", "flooring"]),
  s("welding", "Welding & Grill Work", "Home", ["welder", "gate repair", "grill fabrication"]),
  s("appliance-repair", "Appliance Repair", "Home", ["washing machine repair", "fridge repair", "mixie repair"]),
  s("ro-service", "Water Purifier Service", "Home", ["ro service", "water filter", "purifier repair"]),
  s("cctv", "CCTV Installation", "Home", ["security camera", "cctv repair", "dvr setup"]),
  s("solar-service", "Solar Panel Service", "Home", ["solar installation", "solar cleaning", "inverter solar"]),
  s("interior-design", "Interior Design", "Home", ["home interior", "modular kitchen", "room makeover"]),

  // Tech Help
  s("data-recovery", "Data Recovery", "Tech Help", ["recover files", "hard disk recovery", "pen drive"]),
  s("tv-setup", "Smart TV & DTH Setup", "Tech Help", ["tv installation", "dth", "set top box", "smart tv"]),
  s("software-install", "Software Installation", "Tech Help", ["install software", "antivirus", "ms office setup"]),
  s("digital-literacy", "Smartphone Help for Elders", "Tech Help", ["teach phone", "whatsapp help", "upi payments help"]),

  // Lifestyle
  s("baking", "Baking", "Lifestyle", ["cakes", "cookies", "eggless baking"]),
  s("meditation", "Meditation", "Lifestyle", ["mindfulness", "breathing", "stress relief"]),
  s("home-organising", "Home Organising", "Lifestyle", ["declutter", "wardrobe organising", "kitchen organising"]),

  // Languages
  s("french", "French", "Languages", ["francais", "delf", "french speaking"]),
  s("japanese", "Japanese", "Languages", ["jlpt", "nihongo"]),
  s("sanskrit", "Sanskrit", "Languages", ["slokas", "sanskrit grammar"]),
  s("sign-language", "Indian Sign Language", "Languages", ["isl", "sign language"]),
  s("malayalam", "Malayalam", "Languages", ["malayalam speaking"]),
  s("telugu", "Telugu", "Languages", ["telugu speaking"]),
  s("kannada", "Kannada", "Languages", ["kannada speaking"]),

  // Career
  s("aptitude", "Aptitude Training", "Career", ["quantitative aptitude", "reasoning", "placement aptitude"]),
  s("group-discussion", "Group Discussion Practice", "Career", ["gd practice", "gd"]),
  s("personal-branding", "LinkedIn & Personal Branding", "Career", ["linkedin", "portfolio", "personal brand"]),
  s("career-counselling", "Career Counselling", "Career", ["career guidance", "course selection", "after 12th"]),
  s("public-speaking", "Public Speaking", "Career", ["stage fear", "presentation skills", "toastmasters"]),

  // Software & Data
  s("mobile-app-dev", "Mobile App Development", "Software & Data", ["android", "flutter", "react native", "app development"]),
  s("data-analysis", "Data Analysis", "Software & Data", ["excel", "power bi", "dashboards", "data analytics"]),
  s("machine-learning", "Machine Learning", "Software & Data", ["ml", "ai", "deep learning", "tensorflow"]),
  s("java", "Java", "Software & Data", ["java programming", "spring boot", "oops"]),
  s("c-programming", "C & C++", "Software & Data", ["c language", "cpp", "c++"]),
  s("sql", "SQL & Databases", "Software & Data", ["mysql", "postgres", "database", "dbms"]),
  s("wordpress", "WordPress Websites", "Software & Data", ["wordpress", "blog site", "woocommerce"]),
  s("cloud-devops", "Cloud & DevOps", "Software & Data", ["aws", "azure", "docker", "deployment"]),
  s("cybersecurity", "Cybersecurity Basics", "Software & Data", ["ethical hacking", "security", "phishing awareness"]),

  // Health & Care
  s("physiotherapy", "Physiotherapy", "Health & Care", ["physio", "back pain", "rehab exercises"]),
  s("home-nursing", "Home Nursing", "Health & Care", ["nurse at home", "injection", "wound dressing"]),
  s("elder-care", "Elder Care", "Health & Care", ["caretaker", "senior care", "attendant"]),
  s("first-aid", "First Aid Training", "Health & Care", ["cpr", "first aid", "emergency care"]),
  s("nutrition", "Diet & Nutrition", "Health & Care", ["dietitian", "diet plan", "nutritionist"]),
  s("speech-therapy", "Speech Therapy", "Health & Care", ["speech delay", "stammering", "speech therapist"]),
  s("counselling", "Counselling & Emotional Support", "Health & Care", ["counsellor", "mental health", "talk therapy"]),

  // Beauty & Grooming
  s("bridal-makeup", "Bridal Makeup", "Beauty & Grooming", ["makeup artist", "wedding makeup", "party makeup"]),
  s("hairstyling", "Hairstyling", "Beauty & Grooming", ["hair styling", "bridal hair", "braids"]),
  s("haircut", "Haircut & Barbering", "Beauty & Grooming", ["barber", "hair cut", "home haircut"]),
  s("saree-draping", "Saree Draping", "Beauty & Grooming", ["saree", "pre-pleating"]),
  s("nail-art", "Nail Art", "Beauty & Grooming", ["manicure", "pedicure", "nails"]),
  s("skin-care", "Skin Care & Facials", "Beauty & Grooming", ["facial", "cleanup", "skincare"]),
  s("mens-grooming", "Men's Grooming", "Beauty & Grooming", ["beard trim", "shave", "grooming"]),

  // Sports & Fitness
  s("cricket", "Cricket Coaching", "Sports & Fitness", ["cricket", "batting", "bowling"]),
  s("football", "Football Coaching", "Sports & Fitness", ["football", "soccer"]),
  s("swimming", "Swimming", "Sports & Fitness", ["swimming lessons", "swim coach"]),
  s("badminton", "Badminton", "Sports & Fitness", ["shuttle", "badminton coach"]),
  s("chess", "Chess", "Sports & Fitness", ["chess coaching", "chess openings", "fide"]),
  s("silambam", "Silambam", "Sports & Fitness", ["stick fighting", "tamil martial art"]),
  s("karate", "Karate & Self-Defence", "Sports & Fitness", ["karate", "self defence", "martial arts"]),
  s("zumba", "Zumba & Dance Fitness", "Sports & Fitness", ["zumba", "aerobics", "dance workout"]),
  s("running", "Running Coach", "Sports & Fitness", ["marathon", "running", "jogging plan"]),
  s("kabaddi", "Kabaddi", "Sports & Fitness", ["kabaddi coaching"]),

  // Vehicles
  s("bike-repair", "Bike Repair", "Vehicles", ["two wheeler mechanic", "scooter service", "bike service"]),
  s("car-repair", "Car Mechanic", "Vehicles", ["car service", "car repair", "car ac"]),
  s("car-cleaning", "Car Wash & Detailing", "Vehicles", ["car wash", "car detailing", "interior cleaning"]),
  s("car-driving", "Car Driving Lessons", "Vehicles", ["driving school", "learn driving", "four wheeler"]),
  s("bike-riding", "Two-Wheeler Riding Lessons", "Vehicles", ["learn scooty", "bike riding", "two wheeler licence"]),
  s("ev-service", "EV Servicing", "Vehicles", ["electric scooter", "ev battery", "ev repair"]),
  s("puncture", "Tyre & Puncture Help", "Vehicles", ["puncture", "tyre change", "flat tyre"]),

  // Events & Celebrations
  s("event-planning", "Event Planning", "Events & Celebrations", ["event management", "birthday party", "function planning"]),
  s("decoration", "Decoration", "Events & Celebrations", ["balloon decoration", "flower decoration", "stage decor"]),
  s("catering", "Catering", "Events & Celebrations", ["party food", "bulk cooking", "caterer"]),
  s("dj-sound", "DJ & Sound Setup", "Events & Celebrations", ["dj", "sound system", "speakers"]),
  s("anchoring", "Anchoring / Emcee", "Events & Celebrations", ["compere", "host", "event anchor"]),
  s("wedding-planning", "Wedding Planning", "Events & Celebrations", ["wedding planner", "marriage arrangements"]),

  // Pets & Animals
  s("dog-training", "Dog Training", "Pets & Animals", ["puppy training", "obedience"]),
  s("pet-grooming", "Pet Grooming", "Pets & Animals", ["dog grooming", "cat grooming", "pet bath"]),
  s("pet-sitting", "Pet Sitting & Walking", "Pets & Animals", ["dog walking", "pet care", "pet boarding"]),
  s("aquarium", "Aquarium Care", "Pets & Animals", ["fish tank", "aquarium cleaning"]),

  // Farming & Garden
  s("terrace-gardening", "Terrace Gardening", "Farming & Garden", ["roof garden", "kitchen garden", "grow bags"]),
  s("organic-farming", "Organic Farming", "Farming & Garden", ["natural farming", "organic"]),
  s("garden-maintenance", "Garden Maintenance", "Farming & Garden", ["gardener", "lawn", "landscaping"]),
  s("drip-irrigation", "Drip Irrigation", "Farming & Garden", ["irrigation", "sprinkler"]),
  s("tree-climbing", "Coconut Tree Climbing", "Farming & Garden", ["coconut climbing", "tree cutting"]),
  s("composting", "Composting", "Farming & Garden", ["compost", "vermicompost", "waste to manure"]),
  s("cattle-care", "Cattle & Poultry Care", "Farming & Garden", ["cow care", "poultry", "goat rearing"]),

  // Business & Finance
  s("bookkeeping", "Bookkeeping", "Business & Finance", ["accounts", "ledger", "bookkeeper"]),
  s("gst-filing", "GST Filing", "Business & Finance", ["gst", "gst returns", "gst registration"]),
  s("income-tax", "Income Tax Filing", "Business & Finance", ["itr", "tax filing", "tax return"]),
  s("tally", "Tally", "Business & Finance", ["tally erp", "tally prime"]),
  s("digital-marketing", "Digital Marketing", "Business & Finance", ["seo", "google ads", "instagram marketing"]),
  s("business-setup", "Small Business Setup", "Business & Finance", ["msme registration", "startup", "shop setup"]),
  s("investing-basics", "Personal Finance Basics", "Business & Finance", ["budgeting", "mutual funds basics", "savings"]),

  // Legal & Paperwork
  s("form-filling", "Government Form Help", "Legal & Paperwork", ["aadhaar", "pan card", "ration card", "online forms"]),
  s("passport-help", "Passport & Visa Paperwork", "Legal & Paperwork", ["passport", "visa", "documents"]),
  s("property-papers", "Property Paperwork Guidance", "Legal & Paperwork", ["patta", "registration", "encumbrance"]),
  s("rental-agreement", "Rental Agreement Drafting", "Legal & Paperwork", ["rent agreement", "lease"]),
  s("legal-consult", "Legal Consultation", "Legal & Paperwork", ["lawyer", "advocate", "legal advice"]),

  // Cleaning & Moving
  s("deep-cleaning", "Home Deep Cleaning", "Cleaning & Moving", ["house cleaning", "cleaning service"]),
  s("bathroom-cleaning", "Bathroom Cleaning", "Cleaning & Moving", ["toilet cleaning", "tile cleaning"]),
  s("sofa-cleaning", "Sofa & Carpet Cleaning", "Cleaning & Moving", ["sofa shampoo", "carpet cleaning"]),
  s("pest-control", "Pest Control", "Cleaning & Moving", ["cockroach", "termite", "mosquito"]),
  s("packers-movers", "Packing & Moving", "Cleaning & Moving", ["packers", "movers", "shifting house"]),
  s("tank-cleaning", "Water Tank Cleaning", "Cleaning & Moving", ["sump cleaning", "overhead tank"]),

  // Writing & Translation
  s("content-writing", "Content Writing", "Writing & Translation", ["blog writing", "article writing"]),
  s("copywriting", "Copywriting", "Writing & Translation", ["ad copy", "product descriptions"]),
  s("translation", "Tamil–English Translation", "Writing & Translation", ["translate", "translator", "document translation"]),
  s("proofreading", "Proofreading & Editing", "Writing & Translation", ["editing", "grammar check"]),
  s("typing", "Typing & Data Entry", "Writing & Translation", ["data entry", "typing work", "tamil typing"]),
  s("report-formatting", "Project Report Formatting", "Writing & Translation", ["report formatting", "thesis formatting", "ppt"]),

  // Arts & Crafts
  s("drawing", "Drawing & Sketching", "Arts & Crafts", ["sketching", "pencil drawing", "portrait drawing"]),
  s("canvas-painting", "Canvas Painting", "Arts & Crafts", ["acrylic", "oil painting", "watercolour"]),
  s("kolam", "Kolam & Rangoli", "Arts & Crafts", ["rangoli", "kolam designs"]),
  s("aari-work", "Aari & Embroidery", "Arts & Crafts", ["aari", "embroidery", "maggam work"]),
  s("pottery", "Pottery & Clay", "Arts & Crafts", ["clay modelling", "pottery wheel"]),
  s("paper-craft", "Paper Craft & Origami", "Arts & Crafts", ["origami", "quilling", "craft"]),
  s("calligraphy", "Calligraphy", "Arts & Crafts", ["hand lettering", "tamil calligraphy"]),

  // Dance
  s("bharatanatyam", "Bharatanatyam", "Dance", ["classical dance", "natyam"]),
  s("western-dance", "Western & Hip-hop Dance", "Dance", ["hip hop", "contemporary", "freestyle"]),
  s("folk-dance", "Tamil Folk Dance", "Dance", ["parai", "oyilattam", "karagattam", "kummi"]),
  s("wedding-choreography", "Wedding Choreography", "Dance", ["sangeet", "couple dance", "choreographer"]),

  // Kids & Family
  s("babysitting", "Babysitting", "Kids & Family", ["nanny", "child care", "baby sitter"]),
  s("homework-help", "Homework Help (Primary)", "Kids & Family", ["primary tuition", "homework", "class 1 to 5"]),
  s("phonics", "Phonics & Reading", "Kids & Family", ["phonics", "reading skills", "storytelling"]),
  s("kids-coding", "Coding for Kids", "Kids & Family", ["scratch", "kids programming", "robotics for kids"]),
];
