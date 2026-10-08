import "server-only";

/** Cheap Flash-Lite for short rewrite jobs (2.5-lite is closed to new keys). */
const MODEL = "gemini-3.1-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

export function geminiConfigured() {
  return !!process.env.GEMINI_API_KEY?.trim();
}

type GeminiJson = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
};

/**
 * Calls Gemini with JSON schema output. Keeps the Google SDK out of the bundle;
 * one short REST call is enough for request copy.
 */
export async function geminiJson<T>(opts: {
  system: string;
  user: string;
  schema: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
}): Promise<T> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("GEMINI_API_KEY is not set.");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: "user", parts: [{ text: opts.user }] }],
      generationConfig: {
        temperature: opts.temperature ?? 0.65,
        maxOutputTokens: opts.maxOutputTokens ?? 512,
        responseMimeType: "application/json",
        responseSchema: opts.schema,
      },
    }),
    cache: "no-store",
  });

  const data = (await res.json()) as GeminiJson;
  if (!res.ok) {
    throw new Error(
      data.error?.message || `Gemini request failed (${res.status}).`,
    );
  }

  const text =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ??
    "";
  if (!text.trim()) throw new Error("Gemini returned an empty response.");
  return JSON.parse(text) as T;
}

/** Strip model habits that read as AI slop in local India copy. */
export function cleanRequestCopy(text: string) {
  return text
    .replace(/\u2014|\u2013/g, ",") // em/en dash → comma
    .replace(/\s+,/g, ",")
    .replace(/,{2,}/g, ",")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
