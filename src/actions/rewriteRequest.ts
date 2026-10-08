"use server";

import { runRequestRewrite } from "@/lib/requestRewrite";
import type { RewriteResult } from "@/lib/requestRewriteTypes";
import { requireActionUser } from "@/lib/session";

export type { RewriteResult };

/** Server action wrapper (prefer /api/rewrite-request from the browser). */
export async function rewriteRequestCopy(input: {
  title: string;
  description: string;
  skillName?: string;
  skillCategory?: string;
}): Promise<RewriteResult> {
  try {
    await requireActionUser();
  } catch {
    return { ok: false, error: "Log in to use Rewrite with AI." };
  }
  return runRequestRewrite(input);
}
