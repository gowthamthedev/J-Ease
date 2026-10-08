// End-to-end check of the core flow against a running dev server (npm run dev).
// Search/Request → Match → Invite → Accept → Done → Confirm → Rate → Endorse.
// Run with: npm run e2e   (then npm run db:reset to clean up)
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/package.json`);
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
let failures = 0;
const check = (label, cond) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond) failures++;
};

class Client {
  cookies = new Map();
  async req(path, init = {}) {
    const headers = { ...(init.headers ?? {}), cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ") };
    const res = await fetch(BASE + path, { ...init, headers, redirect: "manual" });
    for (const c of res.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0].split("=");
      this.cookies.set(k, v);
    }
    return res;
  }
  html = async (p) => (await this.req(p)).text();
  async json(p, { method = "GET", body } = {}) {
    const res = await this.req(p, body ? { method, body: JSON.stringify(body), headers: { "content-type": "application/json" } } : { method });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  }
  async submit(path, marker, fields = {}, pageHtml) {
    const html = pageHtml ?? (await this.html(path));
    const form = html.split("<form").slice(1).map((f) => f.split("</form>")[0]).find((f) => f.includes(marker));
    if (!form) return null;
    const fd = new FormData();
    for (const m of form.matchAll(/<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?/g)) fd.append(decode(m[1]), decode(m[2] ?? ""));
    for (const [k, v] of Object.entries(fields)) {
      fd.delete(k);
      for (const item of [v].flat()) fd.append(k, item);
    }
    return this.req(path, { method: "POST", body: fd });
  }
  login = (email) => this.submit("/login", 'id="demo-persona"', { email, next: "/dashboard" });
}

const guitar = await db.skill.findUnique({ where: { slug: "guitar" } });
const arjunRow = await db.user.findUnique({ where: { email: "arjun@jease.test" } });
const sat = new Date();
sat.setDate(sat.getDate() + (((6 - sat.getDay() + 7) % 7) || 7));
const date = `${sat.getFullYear()}-${String(sat.getMonth() + 1).padStart(2, "0")}-${String(sat.getDate()).padStart(2, "0")}`;

const priya = new Client();
const arjun = new Client();
await priya.login("priya@jease.test");
await arjun.login("arjun@jease.test");

// Request + match
let res = await priya.submit(`/requests/new?skill=${guitar.id}`, 'name="title"', {
  skillId: guitar.id, title: "Beginner guitar lessons", description: "Chords and a few Tamil songs",
  mode: "IN_PERSON", locality: "Peelamedu", date, start: "10:00", durationMin: "60", budget: "300", urgency: "NORMAL",
});
const page = res.headers.get("location");
check(`request created → ${page}`, res.status === 303 && page?.startsWith("/requests/"));
const requestId = page.split("/").pop().split("?")[0];
const ranked = [...(await priya.html(page)).matchAll(/hover:text-loom-600" href="\/providers\/([^"]+)">([^<]+)</g)].map((m) => m[2]);
check(`Arjun ranked #1 (${ranked.slice(0, 3).join(" > ")})`, ranked[0] === "Arjun Mohan");

// Invite
const unreadBefore = (await arjun.json("/api/notifications")).body.unread;
res = await priya.submit(page, `value="${arjunRow.id}"`);
check("invite sent", (await db.match.findFirst({ where: { requestId, providerId: arjunRow.id } }))?.status === "INVITED");
check("Arjun's bell shows the invite", (await arjun.json("/api/notifications")).body.unread === unreadBefore + 1);
const chatUrl = `/api/requests/${requestId}/messages`;
check("chat is closed before anyone accepts", (await priya.json(chatUrl)).status === 403);

// Negative: Priya forging provider actions
res = await priya.submit(page, 'value="CANCEL"', { action: "MARK_DONE" });
check("seeker cannot mark work done (rejected with message)", decodeURIComponent(res.headers.get("location") ?? "").includes("person doing the job"));

// Accept
res = await arjun.submit(page, 'value="ACCEPT_INVITE"');
let r = await db.serviceRequest.findUnique({ where: { id: requestId } });
check(`Arjun accepted → ${r.status}`, r.status === "ACCEPTED" && r.providerId === arjunRow.id);
check("flash shown after accept", (res.headers.get("location") ?? "").includes("done=accepted"));

// Chat between the two of them
const sent = await priya.json(chatUrl, { method: "POST", body: { body: "Hi Arjun! See you Saturday at 10?" } });
check("Priya sends a chat message", sent.status === 200 && sent.body.message?.id);
const since = new Date(Date.now() - 60_000).toISOString();
const seen = await arjun.json(`${chatUrl}?after=${encodeURIComponent(since)}`);
check("Arjun receives it by polling", seen.body.messages?.some((m) => m.body.startsWith("Hi Arjun")));
const reply = await arjun.json(chatUrl, { method: "POST", body: { body: "Yes! Bring your guitar." } });
check("Arjun replies", reply.status === 200);
check("empty messages are rejected", (await arjun.json(chatUrl, { method: "POST", body: { body: "   " } })).status === 400);
const karthik = new Client();
await karthik.login("karthik@jease.test");
check("outsiders can't read the chat", (await karthik.json(chatUrl)).status === 403);
const priyaNotes = await db.notification.count({ where: { userId: r.seekerId, link: `${page}#chat`, read: false } });
check("Priya got one message notification", priyaNotes === 1);
await priya.html(page);
check("opening the request marks its notifications read", (await db.notification.count({ where: { userId: r.seekerId, link: { startsWith: page }, read: false } })) === 0);
await arjun.json("/api/notifications", { method: "POST", body: { all: true } });
check("mark all as read clears the bell", (await arjun.json("/api/notifications")).body.unread === 0);

// Negative: confirm before done
res = await priya.submit(page, 'value="CANCEL"', { action: "CONFIRM" });
check("seeker cannot confirm before provider marks done", decodeURIComponent(res.headers.get("location") ?? "").includes("hasn't marked"));

// Done + confirm
await arjun.submit(page, 'value="MARK_DONE"');
r = await db.serviceRequest.findUnique({ where: { id: requestId } });
check(`Arjun marked done → ${r.status}`, r.status === "AWAITING_CONFIRMATION");
const trustBefore = (await db.user.findUnique({ where: { id: arjunRow.id } })).trustScore;
await priya.submit(page, 'value="CONFIRM"');
r = await db.serviceRequest.findUnique({ where: { id: requestId } });
check(`Priya confirmed → ${r.status}`, r.status === "COMPLETED" && !!r.completedAt);

// Rate + endorse
res = await priya.submit(page, 'name="comment"', { rating: "5", tags: ["punctual", "skilled"], comment: "Patient and fun. Learnt three songs!" });
const review = await db.review.findFirst({ where: { requestId, reviewerId: r.seekerId } });
check(`Priya reviewed Arjun ${review?.rating}★ [${review?.tags}]`, review?.rating === 5 && review.tags === "punctual,skilled");
const endBefore = (await db.userSkill.findFirst({ where: { userId: arjunRow.id, skillId: guitar.id } })).endorsementCount;
await priya.submit(page, "Endorse ");
const endAfter = (await db.userSkill.findFirst({ where: { userId: arjunRow.id, skillId: guitar.id } })).endorsementCount;
check(`endorsement counted (${endBefore} → ${endAfter})`, endAfter === endBefore + 1);
const trustAfter = (await db.user.findUnique({ where: { id: arjunRow.id } })).trustScore;
check(`Arjun trust updated (${trustBefore} → ${trustAfter})`, trustAfter !== trustBefore);

await arjun.submit(page, 'name="comment"', { rating: "5", comment: "On time and well prepared." });
check("Arjun reviewed Priya", !!(await db.review.findFirst({ where: { requestId, reviewerId: arjunRow.id } })));
res = await priya.submit(page, 'value="CANCEL"');
check("no second review form / cancel after completion", res === null);

const notes = await db.notification.findMany({ where: { OR: [{ userId: arjunRow.id }, { userId: r.seekerId }], link: page } });
check(`notifications created (${notes.length})`, notes.length >= 5);

const dash = await arjun.html("/dashboard?tab=jobs");
check("Arjun's dashboard lists the job as completed", dash.includes("Beginner guitar lessons") && dash.includes("Completed"));

// Recommendations
const meena = new Client();
await meena.login("meena@jease.test");
const meenaRecs = await meena.html("/dashboard?tab=for-you");
check("Meena is recommended the blouse alteration request", meenaRecs.includes("Blouse alteration before a wedding"));
const arjunRecs = await arjun.html("/dashboard?tab=for-you");
check("Arjun is recommended Senthil's guitar request", arjunRecs.includes("Guitar basics on weekends"));
const priyaRecs = await priya.html("/dashboard?tab=for-you");
check("Priya sees 'people like you also booked'", priyaRecs.includes("People like you also booked") && priyaRecs.includes("also booked"));
check("trending shows on the landing page", (await priya.html("/")).includes("Trending near"));

// Provider offers → seeker accepts
const guitarOpen = await db.serviceRequest.findFirst({ where: { title: "Guitar basics on weekends", status: "OPEN" } });
const offerPage = `/requests/${guitarOpen.id}`;
res = await arjun.submit("/dashboard?tab=for-you", `value="${guitarOpen.id}"`);
check("Arjun offers to help", (await db.match.findFirst({ where: { requestId: guitarOpen.id, providerId: arjunRow.id } }))?.status === "OFFERED");
res = await arjun.submit(offerPage, 'name="requestId"');
check("offering twice isn't possible (no offer button)", res === null || decodeURIComponent(res.headers.get("location") ?? "").includes("already"));
const senthil = new Client();
await senthil.login("senthil@jease.test");
check("Senthil sees the offer", (await senthil.html(offerPage)).includes("People offering to help"));
await senthil.submit(offerPage, 'value="ACCEPT_OFFER"');
const accepted = await db.serviceRequest.findUnique({ where: { id: guitarOpen.id } });
check("Senthil accepts → Arjun is the provider", accepted.status === "ACCEPTED" && accepted.providerId === arjunRow.id);

// Skill verification quiz
async function takeQuiz(client, userSkillId, pickAnswer) {
  const path = `/verify/${userSkillId}`;
  const html = await client.html(path);
  const ids = [...html.matchAll(/name="questionId" value="([^"]+)"/g)].map((m) => m[1]);
  const key = await db.quizQuestion.findMany({ where: { id: { in: ids } } });
  const fields = Object.fromEntries(ids.map((id) => [`answer_${id}`, String(pickAnswer(key.find((k) => k.id === id)))]));
  // Submit the same page we read: every page load draws a fresh random set of questions.
  if (ids.length) await client.submit(path, 'name="userSkillId"', fields, html);
  return ids.length;
}
const photo = await db.userSkill.findFirst({ where: { userId: arjunRow.id, skill: { slug: "photography" } } });
const python = await db.userSkill.findFirst({ where: { userId: arjunRow.id, skill: { slug: "python" } } });
check("other users can't open someone's quiz", (await priya.req(`/verify/${photo.id}`)).status === 404);
const trustPreQuiz = (await db.user.findUnique({ where: { id: arjunRow.id } })).trustScore;
const asked = await takeQuiz(arjun, photo.id, (q) => q.answerIndex);
const photoAfter = await db.userSkill.findUnique({ where: { id: photo.id } });
check(`Arjun passes the Photography quiz (${asked} questions)`, asked === 5 && photoAfter.quizPassed);
const trustPostQuiz = (await db.user.findUnique({ where: { id: arjunRow.id } })).trustScore;
check(`quiz pass raises trust (${trustPreQuiz} → ${trustPostQuiz})`, trustPostQuiz > trustPreQuiz);
await takeQuiz(arjun, python.id, (q) => (q.answerIndex + 1) % 4);
const failed = await db.quizAttempt.findFirst({ where: { userSkillId: python.id }, orderBy: { createdAt: "desc" } });
check("all-wrong Python attempt is recorded as failed", failed && !failed.passed && failed.score === 0);
check("retry is blocked during the cooldown", (await arjun.html(`/verify/${python.id}`)).includes("try again in about"));

console.log(failures ? `\n${failures} FAILED` : "\nALL PASSED");
await db.$disconnect();
process.exit(failures ? 1 : 0);
