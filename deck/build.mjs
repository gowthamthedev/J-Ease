// Builds the J-Ease pitch deck (5-minute slot, 10 slides, 16:9) -> out/J-Ease-Pitch.pptx
// Usage: cd deck && npm run build
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import PptxGenJS from "pptxgenjs";

const here = dirname(fileURLToPath(import.meta.url));
const asset = (f) => join(here, "assets", f);
mkdirSync(join(here, "out"), { recursive: true });

// Brand tokens (src/app/globals.css). Fonts are Windows defaults so the deck looks
// the same on any presentation PC.
const C = {
  brand: "1128A6", deep: "0D1F86", ink: "191B2B", muted: "5B6074", line: "E2E4EE",
  paper: "F5F6FA", white: "FFFFFF", loom50: "EFF2FD", loom100: "DDE3FB", loom200: "BCC7F4", loom400: "5D74DE",
  turmeric: "E9A21B", turmericSoft: "FDF6E6", turmericDeep: "9C6A0C", leaf: "1E7A5F", leafSoft: "E9F6F1",
  night: "0F1222",
};
const F = { head: "Segoe UI", body: "Segoe UI", light: "Segoe UI Light" };
const TOTAL = 10;

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.title = "J-Ease: Intelligent Local Skill & Service Exchange";
pptx.company = "J-Ease";
pptx.subject = "HN-WEB-02 pitch";

const shadow = () => ({ type: "outer", blur: 12, offset: 4, angle: 90, color: "0D1F86", opacity: 0.14 });

/* ---------- Shared pieces ---------- */
function logo(slide, x, y, size, { onBlue = false, word = true } = {}) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w: size, h: size, rectRadius: size * 0.21, fill: { color: onBlue ? C.white : C.brand }, line: { type: "none" } });
  slide.addText("J", { x, y: y - size * 0.02, w: size, h: size, align: "center", valign: "middle", fontFace: "Segoe UI Black", fontSize: size * 46, color: onBlue ? C.brand : C.white, margin: 0 });
  if (word) slide.addText("ease", { x: x + size * 1.2, y: y - size * 0.08, w: size * 3, h: size, valign: "middle", fontFace: F.head, bold: true, fontSize: size * 52, color: onBlue ? C.white : C.brand, margin: 0 });
}

function header(slide, eyebrow, title) {
  slide.background = { color: C.paper };
  slide.addShape(pptx.ShapeType.rect, { x: 0.6, y: 0.55, w: 0.42, h: 0.06, fill: { color: C.turmeric }, line: { type: "none" } });
  slide.addText(eyebrow.toUpperCase(), { x: 1.1, y: 0.38, w: 8, h: 0.4, fontFace: F.body, bold: true, fontSize: 12, color: C.brand, charSpacing: 2, margin: 0 });
  slide.addText(title, { x: 0.6, y: 0.78, w: 12.1, h: 0.9, fontFace: F.head, bold: true, fontSize: 32, color: C.ink, margin: 0, valign: "top" });
}

function footer(slide, n, { onBlue = false } = {}) {
  const color = onBlue ? "C9D1F5" : C.muted;
  slide.addText("J-Ease  ·  jease.vercel.app", { x: 0.6, y: 7.0, w: 6, h: 0.3, fontFace: F.body, fontSize: 10, color, margin: 0 });
  slide.addText(`${n} / ${TOTAL}`, { x: 11.7, y: 7.0, w: 1.0, h: 0.3, fontFace: F.body, fontSize: 10, color, align: "right", margin: 0 });
}

function card(slide, x, y, w, h, fill = C.white) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.14, fill: { color: fill }, line: { color: C.line, width: 0.75 }, shadow: shadow() });
}

function pill(slide, text, x, y, w, { fill = C.loom50, color = C.brand, size = 12 } = {}) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h: 0.38, rectRadius: 0.19, fill: { color: fill }, line: { type: "none" } });
  slide.addText(text, { x, y, w, h: 0.38, align: "center", valign: "middle", fontFace: F.body, bold: true, fontSize: size, color, margin: 0 });
}

function phone(slide, img, x, y, h) {
  const w = h * (1170 / 2532) + 0.16;
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h: h + 0.16, rectRadius: 0.32, fill: { color: C.night }, line: { type: "none" }, shadow: { type: "outer", blur: 24, offset: 8, angle: 90, color: "000000", opacity: 0.35 } });
  slide.addImage({ path: asset(img), x: x + 0.08, y: y + 0.08, w: w - 0.16, h });
}

function browser(slide, img, x, y, w, ratio = 1800 / 2880) {
  const h = w * ratio;
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h: h + 0.32, rectRadius: 0.1, fill: { color: "F0F1F6" }, line: { color: C.line, width: 0.75 }, shadow: shadow() });
  ["FF5F57", "FEBC2E", "28C840"].forEach((c, i) => slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.16 + i * 0.18, y: y + 0.11, w: 0.11, h: 0.11, fill: { color: c }, line: { type: "none" } }));
  slide.addShape(pptx.ShapeType.roundRect, { x: x + 0.8, y: y + 0.07, w: Math.min(3.2, w - 1.2), h: 0.19, rectRadius: 0.06, fill: { color: C.white }, line: { type: "none" } });
  slide.addText("jease.vercel.app", { x: x + 0.9, y: y + 0.07, w: 3, h: 0.19, fontFace: F.body, fontSize: 8, color: C.muted, margin: 0, valign: "middle" });
  slide.addImage({ path: asset(img), x, y: y + 0.32, w, h });
}

/* ---------- 1. Title ---------- */
{
  const s = pptx.addSlide();
  s.background = { color: C.brand };
  // Two woven threads, the product's visual motif.
  s.addShape(pptx.ShapeType.arc, { x: 6.5, y: -3.5, w: 9, h: 7, angleRange: [20, 150], line: { color: C.loom400, width: 2.5, transparency: 20 } });
  logo(s, 0.85, 0.8, 0.62, { onBlue: true });
  s.addText("Someone two streets away can help.", { x: 0.85, y: 2.05, w: 7.6, h: 1.9, fontFace: F.head, bold: true, fontSize: 44, color: C.white, margin: 0, valign: "top", lineSpacingMultiple: 0.95 });
  s.addText("An intelligent local skill & service exchange that matches people across Tamil Nadu with students and neighbours nearby who can teach, repair or build what they need.", { x: 0.85, y: 4.05, w: 7.0, h: 1.1, fontFace: F.body, fontSize: 16, color: "DDE3FB", margin: 0, valign: "top", lineSpacingMultiple: 1.15 });
  pill(s, "HN-WEB-02", 0.85, 5.45, 1.55, { fill: C.turmeric, color: C.ink });
  pill(s, "Live at jease.vercel.app", 2.55, 5.45, 2.75, { fill: C.white, color: C.brand });
  phone(s, "phone-home.png", 9.2, 0.75, 5.75);
  footer(s, 1, { onBlue: true });
  s.addNotes("Hi, we're J-Ease. Our problem statement is HN-WEB-02: an intelligent local skill and service exchange. In one line: someone two streets away can help you, and J-Ease is how you find them. It's a working product, live right now at jease.vercel.app.");
}

/* ---------- 2. Problem ---------- */
{
  const s = pptx.addSlide();
  header(s, "The problem", "Skills are nearby. Finding them isn't.");
  const items = [
    ["Hidden talent", "Students and community members can teach, repair, tutor and build, but the people who need them never hear about it.", C.loom50, C.brand],
    ["Word of mouth", "People who need help rely on whoever they happen to know, or on expensive agencies far away.", C.turmericSoft, C.turmericDeep],
    ["Unknown trust", "Even when you find someone, there's no way to tell if they're skilled, reliable, or free when you need them.", C.leafSoft, C.leaf],
  ];
  items.forEach(([t, b, fill, color], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 2.15, 3.85, 3.7);
    s.addShape(pptx.ShapeType.ellipse, { x: x + 0.35, y: 2.5, w: 0.7, h: 0.7, fill: { color: fill }, line: { type: "none" } });
    s.addText(String(i + 1), { x: x + 0.35, y: 2.5, w: 0.7, h: 0.7, align: "center", valign: "middle", fontFace: F.head, bold: true, fontSize: 20, color, margin: 0 });
    s.addText(t, { x: x + 0.35, y: 3.45, w: 3.2, h: 0.5, fontFace: F.head, bold: true, fontSize: 20, color: C.ink, margin: 0 });
    s.addText(b, { x: x + 0.35, y: 4.0, w: 3.2, h: 1.6, fontFace: F.body, fontSize: 14, color: C.muted, margin: 0, valign: "top", lineSpacingMultiple: 1.15 });
  });
  s.addText("The result: useful local skills go unused, and people who need help pay more or go without.", { x: 0.6, y: 6.2, w: 12, h: 0.45, fontFace: F.body, italic: true, fontSize: 15, color: C.ink, margin: 0 });
  footer(s, 2);
  s.addNotes("The problem: lots of students and neighbours have useful skills, like tutoring, repairs or tailoring, but people who need those skills can't discover them. They fall back on word of mouth, and even then there's no way to judge trust, skill or availability.");
}

/* ---------- 3. Solution: the flow ---------- */
{
  const s = pptx.addSlide();
  header(s, "The solution", "J-Ease handles the whole exchange, end to end");
  const steps = ["Create profile", "Search or request", "Ranked match", "Accept & chat", "Complete", "Rate & endorse"];
  steps.forEach((t, i) => {
    const x = 0.6 + i * 2.05;
    const done = i === 2;
    s.addShape(pptx.ShapeType.roundRect, { x, y: 2.2, w: 1.85, h: 1.45, rectRadius: 0.14, fill: { color: done ? C.brand : C.white }, line: { color: done ? C.brand : C.line, width: 0.75 }, shadow: shadow() });
    s.addText(String(i + 1), { x, y: 2.32, w: 1.85, h: 0.5, align: "center", fontFace: F.head, bold: true, fontSize: 22, color: done ? C.turmeric : C.brand, margin: 0 });
    s.addText(t, { x: x + 0.1, y: 2.85, w: 1.65, h: 0.65, align: "center", valign: "middle", fontFace: F.head, bold: true, fontSize: 14, color: done ? C.white : C.ink, margin: 0 });
    if (i < steps.length - 1) s.addText("›", { x: x + 1.83, y: 2.6, w: 0.24, h: 0.6, align: "center", fontFace: F.head, bold: true, fontSize: 24, color: C.loom200, margin: 0 });
  });
  const cols = [
    ["Need help?", "Search in plain words (\"fan repair\", \"maths tuition\"), or post a request with time, place and budget. Invite up to three people; the first to accept gets a private chat.", C.loom50, C.brand],
    ["Have a skill?", "List skills with level, rate and free time. J-Ease recommends nearby requests you'd be great for, and every completed job builds your trust score.", C.turmericSoft, C.turmericDeep],
  ];
  cols.forEach(([t, b, fill, color], i) => {
    const x = 0.6 + i * 6.15;
    card(s, x, 4.15, 5.95, 2.45, fill);
    s.addText(t, { x: x + 0.35, y: 4.35, w: 5.3, h: 0.5, fontFace: F.head, bold: true, fontSize: 20, color, margin: 0 });
    s.addText(b, { x: x + 0.35, y: 4.9, w: 5.3, h: 1.55, fontFace: F.body, fontSize: 14, color: C.ink, margin: 0, valign: "top", lineSpacingMultiple: 1.15 });
  });
  footer(s, 3);
  s.addNotes("J-Ease covers the full flow the problem asks for: create a profile, search or request, get a ranked match, accept and chat, complete, and rate. It works both ways: people who need help, and people who offer skills, who get recommended requests nearby.");
}

/* ---------- 4. Intelligent matching ---------- */
{
  const s = pptx.addSlide();
  header(s, "The intelligent part", "Ranking you can explain");
  s.addImage({ path: asset("match-breakdown.jpg"), x: 0.6, y: 1.95, w: 6.6, h: 6.6 * (1080 / 1920) });
  s.addText("A real ranking from the app: Arjun scores 92 for a Saturday guitar lesson, and you can see exactly why.", { x: 0.6, y: 5.8, w: 6.6, h: 0.6, fontFace: F.body, fontSize: 12, color: C.muted, margin: 0, italic: true });
  const w = [["Skill fit", 30, C.brand], ["Distance", 20, C.loom400], ["Free at that time", 20, C.leaf], ["Trust score", 20, C.turmeric], ["Verification", 5, "F0B740"], ["Within budget", 5, C.loom200]];
  s.addText("Six weighted factors", { x: 7.65, y: 1.95, w: 5, h: 0.4, fontFace: F.head, bold: true, fontSize: 16, color: C.ink, margin: 0 });
  w.forEach(([t, pct, color], i) => {
    const y = 2.45 + i * 0.45;
    s.addText(t, { x: 7.65, y, w: 2.1, h: 0.35, fontFace: F.body, fontSize: 13, color: C.ink, margin: 0, valign: "middle" });
    s.addShape(pptx.ShapeType.roundRect, { x: 9.8, y: y + 0.08, w: 2.4, h: 0.2, rectRadius: 0.1, fill: { color: C.line }, line: { type: "none" } });
    s.addShape(pptx.ShapeType.roundRect, { x: 9.8, y: y + 0.08, w: Math.max(0.2, 2.4 * (pct / 30)), h: 0.2, rectRadius: 0.1, fill: { color }, line: { type: "none" } });
    s.addText(`${pct}%`, { x: 12.25, y, w: 0.6, h: 0.35, fontFace: F.head, bold: true, fontSize: 13, color: C.ink, margin: 0, valign: "middle" });
  });
  const pts = [
    "Transparent and deterministic: the same request always gives the same ranking.",
    "Urgent requests shift weight toward distance and free time.",
    "New helpers get a small +4 boost so they get a fair first chance.",
  ];
  s.addText(pts.map((t) => ({ text: t, options: { bullet: { indent: 14 }, paraSpaceAfter: 6 } })), { x: 7.65, y: 5.3, w: 5.2, h: 1.4, fontFace: F.body, fontSize: 13, color: C.ink, margin: 0, valign: "top" });
  footer(s, 4);
  s.addNotes("This is the intelligent part. Every candidate gets a score from six factors: skill fit 30 percent, distance, free time and trust 20 each, then verification and price. It's transparent and deterministic, so you can always explain why someone ranks first. Urgent requests re-weight toward distance and availability, and newcomers get a small boost so new helpers aren't locked out.");
}

/* ---------- 5. Trust ---------- */
{
  const s = pptx.addSlide();
  header(s, "Trust & verification", "Trust that's earned, not claimed");
  s.addChart(pptx.ChartType.doughnut, [{ name: "Trust score", labels: ["Ratings", "Completion", "Verified skills", "Experience"], values: [55, 20, 15, 10] }], {
    x: 0.5, y: 1.9, w: 4.6, h: 4.6, holeSize: 62, chartColors: [C.brand, C.leaf, C.turmeric, C.loom200],
    showLegend: false, showValue: false, showPercent: false, showLabel: false, dataBorder: { pt: 2, color: C.paper },
  });
  s.addText([{ text: "0–100", options: { fontSize: 30, bold: true, color: C.ink, breakLine: true } }, { text: "trust score", options: { fontSize: 13, color: C.muted } }], { x: 1.55, y: 3.65, w: 2.5, h: 1.1, align: "center", valign: "middle", fontFace: F.head, margin: 0 });
  const parts = [
    ["Ratings  55%", "Bayesian average: every person starts at 3.8★ worth 5 virtual reviews, so one 5★ review can't game the score.", C.brand],
    ["Completion  20%", "Jobs completed out of jobs accepted.", C.leaf],
    ["Verified skills  15%", "Skill badges earned through short in-app quizzes.", C.turmeric],
    ["Experience  10%", "Grows with completed jobs, with diminishing returns (50 jobs counts as fully experienced).", C.loom200],
  ];
  parts.forEach(([t, b, color], i) => {
    const y = 1.95 + i * 1.05;
    s.addShape(pptx.ShapeType.rect, { x: 5.6, y: y + 0.05, w: 0.08, h: 0.8, fill: { color }, line: { type: "none" } });
    s.addText(t, { x: 5.85, y, w: 6.8, h: 0.38, fontFace: F.head, bold: true, fontSize: 16, color: C.ink, margin: 0 });
    s.addText(b, { x: 5.85, y: y + 0.38, w: 6.8, h: 0.55, fontFace: F.body, fontSize: 13, color: C.muted, margin: 0, valign: "top" });
  });
  s.addText("Plus two-way reviews and skill endorsements after every completed job.", { x: 5.6, y: 6.25, w: 7, h: 0.4, fontFace: F.body, italic: true, fontSize: 13, color: C.ink, margin: 0 });
  footer(s, 5);
  s.addNotes("Trust is earned. The trust score combines ratings, completion rate, verified skills and experience. Ratings use a Bayesian average, so a brand-new account with one 5-star review can't jump above someone with fifty good reviews. Skills can be verified with short quizzes, and both sides review and endorse each other after every job.");
}

/* ---------- 6. Live demo ---------- */
{
  const s = pptx.addSlide();
  header(s, "Live demo", "From search to rating in five steps");
  browser(s, "search-light.png", 0.6, 1.95, 7.4);
  const steps = [
    ["Search", "e.g. “guitar” near Peelamedu: typo-tolerant, with a distance slider"],
    ["See why", "Ranked matches with the six-factor breakdown"],
    ["Request", "Invite a helper; they get a push notification"],
    ["Accept & chat", "A private chat opens once they accept"],
    ["Complete & rate", "Mark done, confirm, review and endorse"],
  ];
  steps.forEach(([t, b], i) => {
    const y = 1.95 + i * 0.92;
    s.addShape(pptx.ShapeType.ellipse, { x: 8.45, y, w: 0.5, h: 0.5, fill: { color: C.brand }, line: { type: "none" } });
    s.addText(String(i + 1), { x: 8.45, y, w: 0.5, h: 0.5, align: "center", valign: "middle", fontFace: F.head, bold: true, fontSize: 14, color: C.white, margin: 0 });
    s.addText(t, { x: 9.1, y: y - 0.04, w: 3.7, h: 0.36, fontFace: F.head, bold: true, fontSize: 15, color: C.ink, margin: 0 });
    s.addText(b, { x: 9.1, y: y + 0.3, w: 3.7, h: 0.5, fontFace: F.body, fontSize: 12, color: C.muted, margin: 0, valign: "top" });
  });
  pill(s, "jease.vercel.app", 8.45, 6.45, 2.4, { fill: C.brand, color: C.white, size: 13 });
  footer(s, 6);
  s.addNotes("Live demo, about 90 seconds. 1: search 'guitar' near Peelamedu. 2: open the top match and show the score breakdown. 3: send a request; the helper gets a push notification. 4: accept, and the chat opens. 5: mark done, confirm and rate. Backup: the 20-second launch video if the network is slow.");
}

/* ---------- 7. Features ---------- */
{
  const s = pptx.addSlide();
  header(s, "Built for real use", "Everything a local exchange needs");
  const tiles = [
    ["Smart search", "171 skills in 23 categories, typo-tolerant, filters for distance, time and rating"],
    ["Maps with privacy", "Tamil Nadu map view; other people's pins are shown approximately"],
    ["Chat", "Private chat per request, once a helper accepts"],
    ["Push notifications", "Installable app (PWA) with real push for invites, accepts and messages"],
    ["AI request rewrite", "Gemini tidies a rough request into a clear one; the user confirms it"],
    ["Google sign-in", "One tap with Google, or email and password with secure reset"],
    ["Recommendations", "“Requests you'd be great for” and trending skills near you"],
    ["Accessible", "Dark mode, keyboard support, reduced motion; Lighthouse accessibility 100"],
  ];
  tiles.forEach(([t, b], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 0.6 + col * 3.07, y = 2.0 + row * 2.3;
    card(s, x, y, 2.87, 2.1);
    s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: y + 0.32, w: 0.36, h: 0.06, fill: { color: i % 2 ? C.turmeric : C.brand }, line: { type: "none" } });
    s.addText(t, { x: x + 0.3, y: y + 0.48, w: 2.35, h: 0.42, fontFace: F.head, bold: true, fontSize: 15, color: C.ink, margin: 0 });
    s.addText(b, { x: x + 0.3, y: y + 0.92, w: 2.35, h: 1.05, fontFace: F.body, fontSize: 11.5, color: C.muted, margin: 0, valign: "top", lineSpacingMultiple: 1.1 });
  });
  footer(s, 7);
  s.addNotes("Beyond the core flow, it's built for real use: smart search over 171 skills, maps that protect privacy, chat, an installable app with real push notifications, an AI rewrite that helps people write clear requests, Google sign-in, recommendations, and accessibility, with a Lighthouse accessibility score of 100.");
}

/* ---------- 8. Architecture ---------- */
{
  const s = pptx.addSlide();
  header(s, "How it's built", "One full-stack app, deployed and tested");
  const chain = [
    ["Browser / installable app", "React 19, Tailwind 4, service worker"],
    ["Next.js 16 on Vercel", "Server Actions and API routes"],
    ["Domain logic", "Matching, trust, recommendations, request state machine"],
    ["Prisma ORM", "Typed queries and migrations"],
    ["Neon Postgres", "Managed database (Singapore)"],
  ];
  chain.forEach(([t, b], i) => {
    const y = 1.95 + i * 0.95;
    const hl = i === 2;
    s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y, w: 6.4, h: 0.78, rectRadius: 0.12, fill: { color: hl ? C.brand : C.white }, line: { color: hl ? C.brand : C.line, width: 0.75 }, shadow: shadow() });
    s.addText(t, { x: 0.9, y, w: 2.9, h: 0.78, fontFace: F.head, bold: true, fontSize: 14, color: hl ? C.white : C.ink, margin: 0, valign: "middle" });
    s.addText(b, { x: 3.7, y, w: 3.2, h: 0.78, fontFace: F.body, fontSize: 11.5, color: hl ? C.loom100 : C.muted, margin: 0, valign: "middle" });
    if (i < chain.length - 1) s.addText("↓", { x: 3.55, y: y + 0.72, w: 0.4, h: 0.28, align: "center", fontFace: F.body, fontSize: 12, color: C.loom200, margin: 0 });
  });
  s.addText("Integrations", { x: 7.6, y: 1.95, w: 5, h: 0.4, fontFace: F.head, bold: true, fontSize: 16, color: C.ink, margin: 0 });
  ["Web Push (VAPID)", "Google OAuth", "Gemini AI", "Leaflet + OpenStreetMap"].forEach((t, i) => pill(s, t, 7.6 + (i % 2) * 2.65, 2.45 + Math.floor(i / 2) * 0.5, 2.5));
  s.addText("Quality", { x: 7.6, y: 3.65, w: 5, h: 0.4, fontFace: F.head, bold: true, fontSize: 16, color: C.ink, margin: 0 });
  const scores = [["100", "Accessibility"], ["100", "Best Practices"], ["100", "SEO"], ["~90", "Performance"]];
  scores.forEach(([n, l], i) => {
    const x = 7.6 + i * 1.32;
    s.addShape(pptx.ShapeType.ellipse, { x: x + 0.12, y: 4.15, w: 0.95, h: 0.95, fill: { color: C.leafSoft }, line: { color: C.leaf, width: 2.5 } });
    s.addText(n, { x: x + 0.12, y: 4.15, w: 0.95, h: 0.95, align: "center", valign: "middle", fontFace: F.head, bold: true, fontSize: 18, color: C.leaf, margin: 0 });
    s.addText(l, { x, y: 5.15, w: 1.2, h: 0.5, align: "center", fontFace: F.body, fontSize: 10.5, color: C.muted, margin: 0, valign: "top" });
  });
  s.addText("Lighthouse, mobile. Plus 68 unit tests and a full end-to-end flow test on every change.", { x: 7.6, y: 5.85, w: 5.2, h: 0.7, fontFace: F.body, fontSize: 12, color: C.ink, margin: 0, valign: "top" });
  footer(s, 8);
  s.addNotes("Technically it's one full-stack Next.js app on Vercel with a Neon Postgres database. The interesting code is the domain layer: matching, trust, recommendations and the request state machine. It has push notifications, Google sign-in, Gemini and maps, scores 100 on Lighthouse accessibility, best practices and SEO, and is covered by 68 unit tests plus an end-to-end test of the full flow.");
}

/* ---------- 9. Scale ---------- */
{
  const s = pptx.addSlide();
  header(s, "Live today", "Ready for all of Tamil Nadu");
  const stats = [["1,000+", "people"], ["171", "skills"], ["23", "categories"], ["70", "towns and cities"], ["3,500+", "completed jobs"]];
  stats.forEach(([n, l], i) => {
    const x = 0.6 + i * 2.46;
    card(s, x, 2.1, 2.26, 2.0);
    s.addText(n, { x, y: 2.3, w: 2.26, h: 0.95, align: "center", fontFace: F.head, bold: true, fontSize: 36, color: C.brand, margin: 0, valign: "middle" });
    s.addText(l, { x, y: 3.25, w: 2.26, h: 0.5, align: "center", fontFace: F.body, fontSize: 14, color: C.muted, margin: 0 });
  });
  card(s, 0.6, 4.5, 12.1, 1.75, C.loom50);
  s.addText([
    { text: "Every flow can be demonstrated live. ", options: { bold: true, color: C.brand } },
    { text: "The site runs with a realistic showcase dataset (clearly marked sample profiles) covering every skill and every part of Tamil Nadu, and real sign-ups work right alongside it. Sample helpers even reply, accept and complete jobs automatically for demos.", options: { color: C.ink } },
  ], { x: 0.95, y: 4.7, w: 11.4, h: 1.35, fontFace: F.body, fontSize: 15, margin: 0, valign: "middle", lineSpacingMultiple: 1.15 });
  footer(s, 9);
  s.addNotes("It's live today with over a thousand people, 171 skills in 23 categories, 70 towns and cities and 3,500 completed jobs. To be transparent: that's a realistic showcase dataset, with clearly marked sample profiles, so every flow can be demonstrated; real users sign up and use it alongside it.");
}

/* ---------- 10. Roadmap + thanks ---------- */
{
  const s = pptx.addSlide();
  s.background = { color: C.brand };
  s.addShape(pptx.ShapeType.arc, { x: 9.6, y: 5.4, w: 7, h: 5, angleRange: [190, 280], line: { color: C.turmeric, width: 2.5, transparency: 35 } });
  s.addText("WHAT'S NEXT", { x: 0.85, y: 0.75, w: 6, h: 0.4, fontFace: F.body, bold: true, fontSize: 12, color: C.turmeric, charSpacing: 2, margin: 0 });
  const next = [
    ["Skill swap with time credits", "Teach an hour, earn an hour: students can exchange without money."],
    ["Tamil and English", "The whole app in both languages."],
    ["Skill-gap heatmap", "Show where demand outstrips supply, and nudge helpers toward it."],
    ["Clash-free scheduling", "Accepted jobs block a helper's calendar automatically."],
  ];
  next.forEach(([t, b], i) => {
    const y = 1.35 + i * 0.95;
    s.addShape(pptx.ShapeType.ellipse, { x: 0.85, y: y + 0.08, w: 0.16, h: 0.16, fill: { color: C.turmeric }, line: { type: "none" } });
    s.addText(t, { x: 1.2, y, w: 6, h: 0.38, fontFace: F.head, bold: true, fontSize: 17, color: C.white, margin: 0 });
    s.addText(b, { x: 1.2, y: y + 0.38, w: 6, h: 0.45, fontFace: F.body, fontSize: 13, color: "C9D1F5", margin: 0, valign: "top" });
  });
  s.addText("Thank you", { x: 7.7, y: 1.3, w: 5, h: 1.0, fontFace: F.head, bold: true, fontSize: 48, color: C.white, margin: 0 });
  s.addText("Try it on your phone right now:", { x: 7.7, y: 2.4, w: 5, h: 0.4, fontFace: F.body, fontSize: 15, color: "DDE3FB", margin: 0 });
  pill(s, "jease.vercel.app", 7.7, 2.95, 3.4, { fill: C.white, color: C.brand, size: 18 });
  logo(s, 7.7, 4.35, 0.55, { onBlue: true });
  s.addText("Jobs Made Easy.", { x: 7.7, y: 5.05, w: 4, h: 0.4, fontFace: F.body, fontSize: 14, color: "DDE3FB", margin: 0 });
  footer(s, 10, { onBlue: true });
  s.addNotes("Next, we want a time-credit skill swap so students can exchange without money, Tamil language support, a skill-gap heatmap, and clash-free scheduling. Thank you. Try it right now on your phone at jease.vercel.app. Happy to take questions.");
}

const file = join(here, "out", "J-Ease-Pitch.pptx");
await pptx.writeFile({ fileName: file });
console.log(file);
