import { runRequestRewrite } from "@/lib/requestRewrite";
import { getCurrentUser } from "@/lib/session";

/** POST JSON { title, description, skillName?, skillCategory? } → rewrite + session mode. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ ok: false, error: "Log in to use Rewrite with AI." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const { title, description, skillName, skillCategory } = body as {
    title?: string;
    description?: string;
    skillName?: string;
    skillCategory?: string;
  };

  const result = await runRequestRewrite({
    title: typeof title === "string" ? title : "",
    description: typeof description === "string" ? description : "",
    skillName: typeof skillName === "string" ? skillName : undefined,
    skillCategory: typeof skillCategory === "string" ? skillCategory : undefined,
  });

  return Response.json(result, { status: result.ok ? 200 : 400 });
}
