export const CATEGORIES = [
  "Academics",
  "Music",
  "Creative",
  "Home",
  "Tech Help",
  "Lifestyle",
  "Languages",
  "Career",
  "Software & Data",
  "Health & Care",
  "Beauty & Grooming",
  "Sports & Fitness",
  "Vehicles",
  "Events & Celebrations",
  "Pets & Animals",
  "Farming & Garden",
  "Business & Finance",
  "Legal & Paperwork",
  "Cleaning & Moving",
  "Writing & Translation",
  "Arts & Crafts",
  "Dance",
  "Kids & Family",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const USER_MODES = ["IN_PERSON", "ONLINE", "BOTH"] as const;
export type UserMode = (typeof USER_MODES)[number];

export const REQUEST_MODES = ["IN_PERSON", "ONLINE"] as const;
export type RequestMode = (typeof REQUEST_MODES)[number];

export const URGENCIES = ["LOW", "NORMAL", "HIGH"] as const;
export type Urgency = (typeof URGENCIES)[number];

export const REQUEST_STATUSES = [
  "OPEN",
  "ACCEPTED",
  "AWAITING_CONFIRMATION",
  "COMPLETED",
  "CANCELLED",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const MATCH_STATUSES = ["INVITED", "OFFERED", "ACCEPTED", "DECLINED", "CLOSED"] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export const MATCH_INITIATORS = ["SEEKER", "PROVIDER"] as const;
export type MatchInitiator = (typeof MATCH_INITIATORS)[number];

export const REVIEW_TAGS = ["punctual", "skilled", "friendly", "good value", "clear communicator"] as const;

export const LEVEL_LABELS: Record<number, string> = {
  1: "Beginner",
  2: "Learner",
  3: "Capable",
  4: "Advanced",
  5: "Expert",
};

export const MODE_LABELS: Record<UserMode, string> = {
  IN_PERSON: "In person",
  ONLINE: "Online",
  BOTH: "In person or online",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  LOW: "Whenever",
  NORMAL: "This week",
  HIGH: "Urgent",
};

export const STATUS_LABELS: Record<RequestStatus, string> = {
  OPEN: "Looking for a match",
  ACCEPTED: "Accepted",
  AWAITING_CONFIRMATION: "Waiting for confirmation",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

/** Maximum providers a seeker can invite at once on a single request. */
export const MAX_INVITES = 3;

/** Default search radius (km) when a request does not specify one. */
export const DEFAULT_MAX_KM = 15;

export const QUIZ_LENGTH = 5;
export const QUIZ_PASS_MARK = 4;
export const QUIZ_COOLDOWN_MS = 60_000;

/** Default map view: all of Tamil Nadu. */
export const MAP_CENTER: [number, number] = [10.9, 78.4];
export const MAP_ZOOM = 7;
