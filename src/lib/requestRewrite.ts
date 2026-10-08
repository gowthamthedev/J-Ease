import "server-only";

import { cleanRequestCopy, geminiConfigured, geminiJson } from "@/lib/gemini";
import { clientIp, hit, waitMessage } from "@/lib/rateLimit";
import type { RewriteResult, RequestModePick } from "@/lib/requestRewriteTypes";
import { inferSessionMode, mergeSessionMode } from "@/lib/sessionMode";

export type { RewriteResult };

const SYSTEM = `You rewrite short help-wanted posts for J-Ease, a neighbourhood skill exchange in Tamil Nadu (India).

Sound like a real person texting a neighbour or college helper. Short, plain, friendly. Not corporate. Not like ChatGPT.

Hard rules:
- Return JSON only matching the schema.
- title: one plain line, under 90 characters, specific (skill + level or goal). No quotes around the whole title.
- description: 2 or 3 short sentences, under 480 characters. Cover level, what they want, and any timing or prep they mentioned.
- Everyday Indian English. Contractions are fine (I'm, don't). Prefer "need help with" over "seeking an instructor".
- Do NOT use em dashes or en dashes. Use commas, full stops, or "and".
- Do NOT use filler: delve, leverage, tapestry, embark, crucial, elevate, streamline, comprehensive, facilitate, unlock, vibrant, seamless, tailored, cutting-edge, game-changer, "patient instructor", "build on that foundation", "I hope this finds you", "in today's world".
- Do NOT invent details the person did not give. You may tidy grammar and order.
- Keep facts from the draft. If a skill is provided, stay on that skill.
- No hashtags, no emoji, no markdown.

Also decide session mode:
- mode must be IN_PERSON or ONLINE.
- modeConfidence is an integer 0-100 for how sure you are.
- modeReason: one short plain sentence explaining why (no em dash).
- Use IN_PERSON when the work needs physical presence (repairs, wiring, plumbing, AC, painting, cleaning, tailoring measurements on site, beauty, vehicles, pets, garden, home visits).
- Use ONLINE only when it can be done over video/call/chat (tutoring, resume review, coding help, languages, design feedback).
- If either could work, prefer what the user's draft implies; if still unclear, prefer IN_PERSON for hands-on skills and ONLINE for desk skills.
- Fan repair, electrician, plumber, mechanic = IN_PERSON with high confidence (90+).`;

type GeminiOut = {
  title: string;
  description: string;
  mode: RequestModePick;
  modeConfidence: number;
  modeReason: string;
};

/** Gemini rewrite (caller must verify the user is logged in). */
export async function runRequestRewrite(input: {
  title: string;
  description: string;
  skillName?: string;
  skillCategory?: string;
}): Promise<RewriteResult> {
  if (!geminiConfigured()) {
    return { ok: false, error: "AI rewrite is not configured yet (missing GEMINI_API_KEY)." };
  }

  const ip = await clientIp();
  const wait = hit(`rewrite:${ip}`, 12, 60_000);
  if (wait) return { ok: false, error: waitMessage(wait) };

  const title = input.title.trim().slice(0, 120);
  const description = input.description.trim().slice(0, 800);
  const draft = [title, description].filter(Boolean).join("\n\n");
  if (draft.length < 8) {
    return { ok: false, error: "Type a bit more in the details first, then rewrite." };
  }

  const heuristic = inferSessionMode(input.skillName, input.skillCategory);

  try {
    const out = await geminiJson<GeminiOut>({
      system: SYSTEM,
      user: [
        input.skillName ? `Skill selected: ${input.skillName}` : "Skill selected: (not chosen yet)",
        input.skillCategory ? `Category: ${input.skillCategory}` : "Category: (unknown)",
        "",
        "Rough draft from the user:",
        draft,
        "",
        "Rewrite into a clear title and details, and pick IN_PERSON or ONLINE with confidence.",
      ].join("\n"),
      schema: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING", description: "One-line request title under 90 characters." },
          description: { type: "STRING", description: "Human request details under 480 characters." },
          mode: { type: "STRING", enum: ["IN_PERSON", "ONLINE"], description: "Best session type." },
          modeConfidence: {
            type: "INTEGER",
            description: "Confidence 0-100 that this mode is correct.",
          },
          modeReason: {
            type: "STRING",
            description: "One short sentence why this mode fits.",
          },
        },
        required: ["title", "description", "mode", "modeConfidence", "modeReason"],
      },
      temperature: 0.55,
      maxOutputTokens: 450,
    });

    const cleanTitle = cleanRequestCopy(String(out.title ?? "")).slice(0, 100);
    const cleanDescription = cleanRequestCopy(String(out.description ?? "")).slice(0, 500);
    if (!cleanTitle || !cleanDescription) {
      return { ok: false, error: "Could not rewrite that. Try adding a clearer detail sentence." };
    }

    const aiMode: RequestModePick = out.mode === "ONLINE" ? "ONLINE" : "IN_PERSON";
    const aiConfidence = Math.max(0, Math.min(100, Math.round(Number(out.modeConfidence) || 0)));
    const aiReason = cleanRequestCopy(String(out.modeReason ?? "")).slice(0, 160) || "AI picked this session type.";

    const merged = mergeSessionMode(heuristic, {
      mode: aiMode,
      confidence: aiConfidence,
      reason: aiReason,
    }) ?? {
      mode: aiMode,
      confidence: aiConfidence,
      reason: aiReason,
      locked: aiMode === "IN_PERSON" && aiConfidence >= 90,
    };

    return {
      ok: true,
      title: cleanTitle,
      description: cleanDescription,
      mode: merged.mode,
      modeConfidence: merged.confidence,
      modeReason: merged.reason,
      modeLocked: merged.locked,
    };
  } catch (err) {
    console.error("runRequestRewrite:", err instanceof Error ? err.message : err);
    return { ok: false, error: "Rewrite failed. Check the API key or try again in a moment." };
  }
}
